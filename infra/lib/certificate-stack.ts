import { CfnOutput, Stack, StackProps, Tags } from "aws-cdk-lib";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as route53 from "aws-cdk-lib/aws-route53";
import { Construct } from "constructs";

export interface CertificateSettings {
  domainName: string
  hostedZoneId: string
}

export class CertificateStack extends Stack {
  constructor(scope: Construct, id: string, settings: CertificateSettings, props?: StackProps) {
    super(scope, id, props);

    const zone = route53.HostedZone.fromHostedZoneAttributes(this, "HostedZone", {
      hostedZoneId: settings.hostedZoneId,
      zoneName: settings.domainName,
    });

    const certificate = new acm.Certificate(this, "SiteCertificate", {
      domainName: settings.domainName,
      subjectAlternativeNames: [`www.${settings.domainName}`],
      validation: acm.CertificateValidation.fromDns(zone),
    });

    Tags.of(this).add("project", "stefano-portfolio");
    new CfnOutput(this, "CertificateArn", { value: certificate.certificateArn });
  }
}
