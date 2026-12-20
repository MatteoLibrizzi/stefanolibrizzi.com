import { CfnOutput, CfnResource, Duration, RemovalPolicy, Stack, StackProps, Tags } from "aws-cdk-lib";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as apigwv2 from "aws-cdk-lib/aws-apigatewayv2";
import * as budgets from "aws-cdk-lib/aws-budgets";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as logs from "aws-cdk-lib/aws-logs";
import * as route53 from "aws-cdk-lib/aws-route53";
import * as targets from "aws-cdk-lib/aws-route53-targets";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

export interface PortfolioSettings {
  githubOidcSubPrefix: string
  approvalEnvironmentName: string
  existingGithubOidcProviderArn?: string
  domainName?: string
  certificateArn?: string
  hostedZoneId?: string
  hostedZoneName?: string
  budgetAlertEmail?: string
}

const EMPTY_BUCKET_PYTHON = [
  "import json, urllib.request, boto3",
  "def _send(event, context, status, reason=''):",
  "    body = json.dumps({'Status': status, 'Reason': reason, 'PhysicalResourceId': event.get('PhysicalResourceId', context.log_stream_name), 'StackId': event['StackId'], 'RequestId': event['RequestId'], 'LogicalResourceId': event['LogicalResourceId']}).encode('utf-8')",
  "    req = urllib.request.Request(event['ResponseURL'], data=body, headers={'content-type': '', 'content-length': str(len(body))}, method='PUT')",
  "    urllib.request.urlopen(req, timeout=15).read()",
  "def handler(event, context):",
  "    try:",
  "        if event.get('RequestType') == 'Delete':",
  "            bucket = boto3.resource('s3').Bucket(event['ResourceProperties']['BucketName'])",
  "            bucket.object_versions.delete()",
  "            bucket.objects.all().delete()",
  "        _send(event, context, 'SUCCESS')",
  "    except Exception as exc:",
  "        _send(event, context, 'FAILED', str(exc))",
].join("\n");

const INITIAL_API_STUB_PYTHON = [
  "import json",
  "def handler(event, context):",
  "    return {",
  "        'statusCode': 200,",
  "        'headers': {'content-type': 'application/json'},",
  "        'body': json.dumps({'status': 'ok', 'service': 'Stefano Librizzi API', 'version': 'bootstrap', 'environment': 'production', 'python': '3.12', 'timestamp': ''}),",
  "    }",
].join("\n");

const SPA_REWRITE_JS = [
  "function handler(event) {",
  "  var request = event.request;",
  "  var uri = request.uri;",
  "  if (uri.startsWith('/api/')) { return request; }",
  "  var lastSegment = uri.split('/').pop() || '';",
  "  if (!lastSegment.includes('.')) { request.uri = '/index.html'; }",
  "  return request;",
  "}",
].join("\n");

export class PortfolioStack extends Stack {
  constructor(scope: Construct, id: string, settings: PortfolioSettings, props?: StackProps) {
    super(scope, id, props);

    const siteBucket = new s3.Bucket(this, "PortfolioBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const cleanupLogs = new logs.LogGroup(this, "BucketCleanupLogs", {
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const cleanupFn = new lambda.Function(this, "BucketCleanupFunction", {
      runtime: lambda.Runtime.PYTHON_3_12,
      architecture: lambda.Architecture.ARM_64,
      handler: "index.handler",
      timeout: Duration.minutes(2),
      logGroup: cleanupLogs,
      code: lambda.Code.fromInline(EMPTY_BUCKET_PYTHON),
    });

    siteBucket.grantReadWrite(cleanupFn);
    cleanupFn.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ["s3:ListBucketVersions", "s3:DeleteObjectVersion"],
        resources: [siteBucket.bucketArn, `${siteBucket.bucketArn}/*`],
      }),
    );

    const emptyOnDestroy = new CfnResource(this, "EmptyBucketOnDestroy", {
      type: "Custom::EmptyS3Bucket",
      properties: {
        ServiceToken: cleanupFn.functionArn,
        BucketName: siteBucket.bucketName,
      },
    });
    if (cleanupFn.role) {
      // Keep the cleanup Lambda's S3 delete policies attached until EmptyBucketOnDestroy finishes deleting objects.
      for (const child of cleanupFn.role.node.children) {
        emptyOnDestroy.node.addDependency(child);
      }
    }

    const apiLogs = new logs.LogGroup(this, "ApiLogGroup", {
      retention: logs.RetentionDays.TWO_WEEKS,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const apiFunction = new lambda.Function(this, "ApiFunction", {
      runtime: lambda.Runtime.PYTHON_3_12,
      architecture: lambda.Architecture.ARM_64,
      handler: "lambda_entry.handler",
      memorySize: 256,
      timeout: Duration.seconds(10),
      logGroup: apiLogs,
      environment: {
        APP_ENV: "production",
        APP_VERSION: "0.1.0",
      },
      code: lambda.Code.fromInline(INITIAL_API_STUB_PYTHON),
    });

    const httpApi = new apigwv2.CfnApi(this, "HttpApi", {
      name: "stefano-portfolio-api",
      protocolType: "HTTP",
    });

    const httpIntegration = new apigwv2.CfnIntegration(this, "HttpApiIntegration", {
      apiId: httpApi.ref,
      integrationType: "AWS_PROXY",
      integrationUri: apiFunction.functionArn,
      payloadFormatVersion: "2.0",
    });

    const httpRoute = new apigwv2.CfnRoute(this, "HttpApiRoute", {
      apiId: httpApi.ref,
      routeKey: "ANY /api/{proxy+}",
      target: `integrations/${httpIntegration.ref}`,
    });

    const httpStage = new apigwv2.CfnStage(this, "HttpApiStage", {
      apiId: httpApi.ref,
      stageName: "$default",
      autoDeploy: true,
      // Cap steady and burst request rates at the edge so runaway traffic cannot inflate Lambda spend.
      defaultRouteSettings: {
        throttlingRateLimit: 10,
        throttlingBurstLimit: 25,
      },
    });
    httpStage.addResourceDependency(httpRoute);

    new lambda.CfnPermission(this, "AllowHttpApiInvoke", {
      action: "lambda:InvokeFunction",
      functionName: apiFunction.functionName,
      principal: "apigateway.amazonaws.com",
      sourceArn: `arn:aws:execute-api:${this.region}:${this.account}:${httpApi.ref}/*/*/api/*`,
    });

    const spaRewriteFunction = new cloudfront.Function(this, "SpaRewriteFunction", {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(SPA_REWRITE_JS),
    });

    // Isolate static web files under /site so Lambda zip artifacts in /lambda are never exposed by CloudFront.
    const s3Origin = origins.S3BucketOrigin.withOriginAccessControl(siteBucket, {
      originPath: "/site",
    });

    const apiOrigin = new origins.HttpOrigin(`${httpApi.ref}.execute-api.${this.region}.amazonaws.com`, {
      protocolPolicy: cloudfront.OriginProtocolPolicy.HTTPS_ONLY,
    });

    const hasCustomDomain = Boolean(settings.domainName && settings.certificateArn);
    const zoneName = settings.hostedZoneName ?? settings.domainName;
    const isApexDomain = Boolean(settings.domainName && zoneName && settings.domainName === zoneName);
    const customHostnames = hasCustomDomain
      ? isApexDomain
        ? [settings.domainName!, `www.${settings.domainName!}`]
        : [settings.domainName!]
      : undefined;

    const distribution = new cloudfront.Distribution(this, "PortfolioDistribution", {
      comment: "Stefano Librizzi Portfolio & API",
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      domainNames: customHostnames,
      certificate: hasCustomDomain
        ? acm.Certificate.fromCertificateArn(this, "CustomDomainCert", settings.certificateArn!)
        : undefined,
      defaultBehavior: {
        origin: s3Origin,
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        responseHeadersPolicy: cloudfront.ResponseHeadersPolicy.SECURITY_HEADERS,
        functionAssociations: [
          {
            function: spaRewriteFunction,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          },
        ],
      },
      additionalBehaviors: {
        "/api/*": {
          origin: apiOrigin,
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.HTTPS_ONLY,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          // Forward client headers and query strings without overriding API Gateway's expected Host header.
          originRequestPolicy: cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
        },
      },
    });

    if (hasCustomDomain && settings.hostedZoneId && zoneName && customHostnames) {
      const zone = route53.HostedZone.fromHostedZoneAttributes(this, "PortfolioHostedZone", {
        hostedZoneId: settings.hostedZoneId,
        zoneName,
      });
      const cfTarget = route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(distribution));
      customHostnames.forEach((host, idx) => {
        const suffix = idx === 0 ? "Primary" : `Alt${idx}`;
        new route53.ARecord(this, `AliasA${suffix}`, { zone, recordName: host, target: cfTarget });
        new route53.AaaaRecord(this, `AliasAaaa${suffix}`, { zone, recordName: host, target: cfTarget });
      });
    }

    const oidcProviderArn =
      settings.existingGithubOidcProviderArn ??
      new iam.CfnOIDCProvider(this, "GithubOidcProvider", {
        url: "https://token.actions.githubusercontent.com",
        clientIdList: ["sts.amazonaws.com"],
        thumbprintList: ["6938fd4d98bab03faadb97b34396831e3780aea1"],
      }).attrArn;

    const appDeployRole = new iam.Role(this, "GithubAppDeployRole", {
      description: "Deploys static UI and FastAPI code on pushes to main; cannot create or alter AWS infrastructure.",
      assumedBy: new iam.FederatedPrincipal(
        oidcProviderArn,
        {
          StringEquals: {
            "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
            "token.actions.githubusercontent.com:sub": `${settings.githubOidcSubPrefix}:ref:refs/heads/main`,
          },
        },
        "sts:AssumeRoleWithWebIdentity",
      ),
    });

    appDeployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ["s3:ListBucket"],
        resources: [siteBucket.bucketArn],
      }),
    );
    appDeployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
        resources: [`${siteBucket.bucketArn}/site/*`, `${siteBucket.bucketArn}/lambda/*`],
      }),
    );
    appDeployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ["cloudfront:CreateInvalidation"],
        resources: [`arn:aws:cloudfront::${this.account}:distribution/${distribution.distributionId}`],
      }),
    );
    appDeployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ["lambda:UpdateFunctionCode", "lambda:GetFunction", "lambda:GetFunctionConfiguration"],
        resources: [apiFunction.functionArn],
      }),
    );

    const cdkDiffRole = new iam.Role(this, "GithubCdkDiffRole", {
      description: "Read-only role allowing GitHub Actions to render cdk diff before approval.",
      assumedBy: new iam.FederatedPrincipal(
        oidcProviderArn,
        {
          StringEquals: {
            "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          },
          StringLike: {
            "token.actions.githubusercontent.com:sub": `${settings.githubOidcSubPrefix}:*`,
          },
        },
        "sts:AssumeRoleWithWebIdentity",
      ),
    });

    cdkDiffRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "cloudformation:DescribeStacks",
          "cloudformation:GetTemplate",
          "cloudformation:ListStackResources",
          "cloudformation:DescribeStackEvents",
        ],
        resources: [
          `arn:aws:cloudformation:${this.region}:${this.account}:stack/${this.stackName}/*`,
          `arn:aws:cloudformation:${this.region}:${this.account}:stack/StefanoPortfolioZone/*`,
          `arn:aws:cloudformation:us-east-1:${this.account}:stack/StefanoPortfolioCert/*`,
        ],
      }),
    );

    const cdkDeployRole = new iam.Role(this, "GithubCdkDeployRole", {
      description: "Deploys CDK changes to StefanoPortfolio only after GitHub Environment approval by Matteo.",
      assumedBy: new iam.FederatedPrincipal(
        oidcProviderArn,
        {
          StringEquals: {
            "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
            "token.actions.githubusercontent.com:sub": `${settings.githubOidcSubPrefix}:environment:${settings.approvalEnvironmentName}`,
          },
        },
        "sts:AssumeRoleWithWebIdentity",
      ),
    });

    cdkDeployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ["cloudformation:*"],
        resources: [
          `arn:aws:cloudformation:${this.region}:${this.account}:stack/${this.stackName}/*`,
          `arn:aws:cloudformation:${this.region}:${this.account}:stack/StefanoPortfolioZone/*`,
          `arn:aws:cloudformation:us-east-1:${this.account}:stack/StefanoPortfolioCert/*`,
        ],
      }),
    );
    cdkDeployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "s3:*",
          "cloudfront:*",
          "apigateway:*",
          "lambda:*",
          "logs:*",
          "budgets:*",
          "acm:DescribeCertificate",
          "acm:RequestCertificate",
          "acm:DeleteCertificate",
          "acm:AddTagsToCertificate",
          "route53:GetHostedZone",
          "route53:CreateHostedZone",
          "route53:DeleteHostedZone",
          "route53:ListHostedZones",
          "route53:ChangeTagsForResource",
          "route53:ChangeResourceRecordSets",
          "route53:GetChange",
          "route53:ListResourceRecordSets",
          "iam:GetRole",
          "iam:CreateRole",
          "iam:DeleteRole",
          "iam:UpdateAssumeRolePolicy",
          "iam:PutRolePolicy",
          "iam:DeleteRolePolicy",
          "iam:GetRolePolicy",
          "iam:AttachRolePolicy",
          "iam:DetachRolePolicy",
          "iam:PassRole",
          "iam:TagRole",
          "iam:UntagRole",
          "iam:GetOpenIDConnectProvider",
          "iam:CreateOpenIDConnectProvider",
          "iam:DeleteOpenIDConnectProvider",
          "iam:UpdateOpenIDConnectProviderThumbprint",
          "iam:TagOpenIDConnectProvider",
        ],
        resources: ["*"],
      }),
    );
    cdkDeployRole.addToPolicy(
      new iam.PolicyStatement({
        // Prevent this project's CDK role from ever touching Lightsail or unrelated CloudFormation stacks.
        effect: iam.Effect.DENY,
        actions: ["lightsail:*"],
        resources: ["*"],
      }),
    );

    if (settings.budgetAlertEmail) {
      new budgets.CfnBudget(this, "MonthlyCostBudget", {
        budget: {
          budgetName: "stefano-portfolio-monthly-usd",
          budgetType: "COST",
          timeUnit: "MONTHLY",
          budgetLimit: { amount: 5, unit: "USD" },
        },
        notificationsWithSubscribers: [
          {
            notification: {
              notificationType: "ACTUAL",
              comparisonOperator: "GREATER_THAN",
              threshold: 80,
              thresholdType: "PERCENTAGE",
            },
            subscribers: [{ subscriptionType: "EMAIL", address: settings.budgetAlertEmail }],
          },
          {
            notification: {
              notificationType: "FORECASTED",
              comparisonOperator: "GREATER_THAN",
              threshold: 100,
              thresholdType: "PERCENTAGE",
            },
            subscribers: [{ subscriptionType: "EMAIL", address: settings.budgetAlertEmail }],
          },
        ],
      });
    }

    Tags.of(this).add("project", "stefano-portfolio");

    new CfnOutput(this, "WebsiteUrl", {
      value: hasCustomDomain ? `https://${settings.domainName}` : `https://${distribution.distributionDomainName}`,
    });
    new CfnOutput(this, "CloudFrontUrl", { value: `https://${distribution.distributionDomainName}` });
    new CfnOutput(this, "CloudFrontDistributionId", { value: distribution.distributionId });
    new CfnOutput(this, "SiteBucketName", { value: siteBucket.bucketName });
    new CfnOutput(this, "ApiFunctionName", { value: apiFunction.functionName });
    new CfnOutput(this, "AppDeployRoleArn", { value: appDeployRole.roleArn });
    new CfnOutput(this, "CdkDiffRoleArn", { value: cdkDiffRole.roleArn });
    new CfnOutput(this, "CdkDeployRoleArn", { value: cdkDeployRole.roleArn });
  }
}
