# Infrastructure Guide (`infra/`)

AWS CDK (TypeScript) infrastructure defining the serverless hosting, API, TLS certificate, DNS, and GitHub Actions OIDC roles for `stefanolibrizzi.com`.

## What Lives Here

- `bin/portfolio.ts`: CDK application entrypoint defining three bootstrap-free stacks (`LegacyStackSynthesizer`):
  - `StefanoPortfolioZone` (`eu-west-2`): Public Route 53 Hosted Zone for `stefanolibrizzi.com` (delegated from GoDaddy).
  - `StefanoPortfolioCert` (`us-east-1`): DNS-validated ACM TLS certificate required by CloudFront.
  - `StefanoPortfolio` (`eu-west-2`): Private S3 bucket + auto-empty custom resource, CloudFront CDN (`PriceClass_100`), SPA viewer-request function, Route 53 Alias records, HTTP API Gateway, `arm64` Python 3.12 Lambda, and GitHub OIDC roles.
- `lib/portfolio-stack.ts`: Core AWS resources and least-privilege IAM roles.
- `lib/certificate-stack.ts`: `us-east-1` ACM certificate stack.
- `aws.sh` & `cdk.sh`: Local CLI wrappers used by Matteo on AWS profile `personal`.

## Do You Need to Touch `infra/`?

- **For 99% of changes (no)**: Editing React components, portfolio content, static files, or Python FastAPI routes/dependencies in `frontend/` and `backend/` requires **zero** edits in `infra/` and deploys automatically via `deploy-app.yml`.
- **When `infra/` changes are needed**: Increasing Lambda memory (`memorySize: 256`) or timeout (`Duration.seconds(10)`), adding environment variables to Lambda, adding a DynamoDB table or extra S3 bucket, or switching domains.

## Approval Flow for `infra/` Changes

Because Matteo manages the AWS account and billing:
1. Verify your TypeScript and CloudFormation synthesis locally:
   ```bash
   cd infra
   npm install
   npm run check
   npm run synth:ci
   ```
2. Push your branch/PR or push to `main`.
3. `.github/workflows/deploy-infra.yml` runs **Preview CDK Diff** first and posts the CloudFormation diff to the GitHub Actions run summary, then **pauses** in the `cdk-approval` Environment until Matteo clicks **Approve and deploy** on GitHub.

For domain migration (`stefanolibrizzi.com`), GitHub Secrets reference, and full stack teardown (`npm run destroy`), see [../docs/INFRASTRUCTURE.md](../docs/INFRASTRUCTURE.md).
