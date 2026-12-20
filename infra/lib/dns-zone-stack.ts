import { CfnOutput, Fn, RemovalPolicy, Stack, StackProps, Tags } from "aws-cdk-lib";
import * as route53 from "aws-cdk-lib/aws-route53";
import { Construct } from "constructs";

export interface DnsZoneSettings {
  zoneName: string
}

export class DnsZoneStack extends Stack {
  constructor(scope: Construct, id: string, settings: DnsZoneSettings, props?: StackProps) {
    super(scope, id, props);

    const hostedZone = new route53.PublicHostedZone(this, "PublicHostedZone", {
      zoneName: settings.zoneName,
      comment: "Public DNS zone for Stefano Librizzi portfolio (delegated from GoDaddy)",
    });
    hostedZone.applyRemovalPolicy(RemovalPolicy.DESTROY);

    Tags.of(this).add("project", "stefano-portfolio");

    new CfnOutput(this, "HostedZoneId", { value: hostedZone.hostedZoneId });
    new CfnOutput(this, "NameServers", {
      value: Fn.join(", ", hostedZone.hostedZoneNameServers ?? []),
    });
  }
}
