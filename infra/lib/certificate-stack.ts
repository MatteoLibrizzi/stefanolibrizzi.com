import { CfnOutput, Stack, StackProps, Tags } from "aws-cdk-lib";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as route53 from "aws-cdk-lib/aws-route53";
import { Construct } from "constructs";

export interface CertificateSettings {
  domainName: string
  hostedZoneId: string
  hostedZoneName: string
}

export class CertificateStack extends Stack {
  constructor(scope: Construct, id: string, settings: CertificateSettings, props?: StackProps) {
    super(scope, id, props);

    const zone = route53.HostedZone.fromHostedZoneAttributes(this, "PrimaryHostedZone", {
      hostedZoneId: settings.hostedZoneId,
      zoneName: settings.hostedZoneName,
    });

    const isApexDomain = settings.domainName === settings.hostedZoneName;
    const certificate = new acm.Certificate(this, "ApexSiteCertificate", {
      domainName: settings.domainName,
      subjectAlternativeNames: isApexDomain ? [`www.${settings.domainName}`] : undefined,
      validation: acm.CertificateValidation.fromDns(zone),
    });

    Tags.of(this).add("project", "stefano-portfolio");
    new CfnOutput(this, "CertificateArn", { value: certificate.certificateArn });
  }
}
