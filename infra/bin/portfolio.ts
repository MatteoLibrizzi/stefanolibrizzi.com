import { App, LegacyStackSynthesizer } from "aws-cdk-lib";
import { CertificateStack } from "../lib/certificate-stack";
import { DnsZoneStack } from "../lib/dns-zone-stack";
import { PortfolioStack } from "../lib/portfolio-stack";

const offlineSynth = process.env.CDK_OFFLINE_SYNTH === "1";
const expectedAccount = process.env.AWS_EXPECTED_ACCOUNT ?? (offlineSynth ? "000000000000" : "");
const activeAccount = process.env.CDK_DEFAULT_ACCOUNT ?? (offlineSynth ? "000000000000" : "");

if (!expectedAccount) {
  throw new Error("AWS_EXPECTED_ACCOUNT is required. Run via ./cdk.sh or set CDK_OFFLINE_SYNTH=1 for CI checks.");
}
if (!offlineSynth && activeAccount !== expectedAccount) {
  throw new Error(
    `Refusing: active AWS account ${activeAccount || "(none)"} does not match expected ${expectedAccount}.`,
  );
}

// Repositories created since July 2026 emit immutable @owner_id and @repo_id OIDC subject claims.
const githubOidcSubPrefix =
  process.env.GITHUB_OIDC_SUB_PREFIX ?? "repo:MatteoLibrizzi@48219013/stefanolibrizzi.com@1503123727";
const region = process.env.CDK_DEFAULT_REGION ?? "eu-west-2";
const domainName = process.env.CUSTOM_DOMAIN_NAME || undefined;
const hostedZoneId = process.env.HOSTED_ZONE_ID || undefined;
const hostedZoneName = process.env.HOSTED_ZONE_NAME || domainName;
const certificateArn = process.env.ACM_CERTIFICATE_ARN || undefined;

const managedZoneName = process.env.MANAGED_ZONE_NAME ?? "stefanolibrizzi.com";

const app = new App();

new DnsZoneStack(
  app,
  "StefanoPortfolioZone",
  { zoneName: managedZoneName },
  {
    env: { account: expectedAccount, region },
    synthesizer: new LegacyStackSynthesizer(),
    description: "Route 53 public hosted zone for stefanolibrizzi.com.",
  },
);

if (domainName && hostedZoneId && hostedZoneName) {
  // CloudFront requires custom-domain ACM certificates to live in us-east-1.
  new CertificateStack(
    app,
    "StefanoPortfolioCert",
    { domainName, hostedZoneId, hostedZoneName },
    {
      env: { account: expectedAccount, region: "us-east-1" },
      synthesizer: new LegacyStackSynthesizer(),
      description: "CloudFront TLS certificate in us-east-1 for Stefano Librizzi portfolio.",
    },
  );
}

new PortfolioStack(
  app,
  "StefanoPortfolio",
  {
    githubOidcSubPrefix,
    approvalEnvironmentName: "cdk-approval",
    existingGithubOidcProviderArn: process.env.EXISTING_GITHUB_OIDC_ARN || undefined,
    domainName,
    certificateArn,
    hostedZoneId,
    hostedZoneName,
    budgetAlertEmail: process.env.BUDGET_ALERT_EMAIL || undefined,
  },
  {
    env: { account: expectedAccount, region },
    // Deploy the CloudFormation template directly without a CDKToolkit bootstrap bucket or roles.
    synthesizer: new LegacyStackSynthesizer(),
    description: "Stefano Librizzi serverless portfolio, FastAPI Lambda, and OIDC CI roles. cdk destroy removes all resources.",
  },
);
