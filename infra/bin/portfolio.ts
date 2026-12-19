import { App, LegacyStackSynthesizer } from "aws-cdk-lib";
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

const githubRepo = process.env.GITHUB_REPO ?? "MatteoLibrizzi/stefanolibrizzi.com";
const region = process.env.CDK_DEFAULT_REGION ?? "eu-west-2";

const app = new App();
new PortfolioStack(
  app,
  "StefanoPortfolio",
  {
    githubRepo,
    approvalEnvironmentName: "cdk-approval",
    existingGithubOidcProviderArn: process.env.EXISTING_GITHUB_OIDC_ARN || undefined,
    domainName: process.env.CUSTOM_DOMAIN_NAME || undefined,
    certificateArn: process.env.ACM_CERTIFICATE_ARN || undefined,
    budgetAlertEmail: process.env.BUDGET_ALERT_EMAIL || undefined,
  },
  {
    env: { account: expectedAccount, region },
    // Deploy the CloudFormation template directly without a CDKToolkit bootstrap bucket or roles.
    synthesizer: new LegacyStackSynthesizer(),
    description: "Stefano Librizzi serverless portfolio, FastAPI Lambda, and OIDC CI roles. cdk destroy removes all resources.",
  },
);
