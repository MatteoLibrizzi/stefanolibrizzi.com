# Infrastructure & Billing Guardrails

This infrastructure runs in AWS (`eu-west-2` with a companion CloudFront TLS stack in `us-east-1`) without `CDKToolkit` bootstrap assets (`LegacyStackSynthesizer`). Running `npm run destroy` deletes all three stacks (`StefanoPortfolio`, `StefanoPortfolioCert`, and `StefanoPortfolioZone`) and leaves zero staging buckets or roles behind.

## Architecture & Cost Controls

- **Public DNS (`StefanoPortfolioZone`)**: Route 53 Hosted Zone for `stefanolibrizzi.com` (`USD 0.50/month`), with nameservers delegated from GoDaddy.
- **TLS Certificate (`StefanoPortfolioCert`, `us-east-1`)**: Free DNS-validated ACM certificate covering `stefanolibrizzi.com` and `www.stefanolibrizzi.com`.
- **Static Hosting**: Private S3 bucket (`PortfolioBucket`, prefix `/site`) served via CloudFront Origin Access Control (`PriceClass_100`). An inline Python custom resource empties the bucket on stack deletion so `cdk destroy` succeeds in one command.
- **Serverless API**: CloudFront forwards `/api/*` with caching disabled to HTTP API Gateway (`$default` stage) and an `arm64` Python 3.12 Lambda (`256 MB`, `10 s` timeout, 14-day CloudWatch log retention).
- **Rate Limiting**: HTTP API Gateway enforces a steady limit of `10 req/s` and a burst cap of `25` at the edge.
- **Estimated Monthly Cost**: `USD 0.50/month` for the Route 53 Hosted Zone plus `USD 0.00` to `USD 0.10/month` for S3, CloudFront, API Gateway, and Lambda under normal portfolio traffic.

## Two-Tier GitHub Actions Security Model

1. **Routine App Deploys (`deploy-app.yml`)**:
   - Triggered on pushes to `main` affecting `frontend/` or `backend/`.
   - Uses `GithubAppDeployRole`, scoped strictly to S3 object sync, CloudFront invalidation, and `lambda:UpdateFunctionCode` on this single function. It cannot create AWS resources or raise memory, timeout, or rate limits.
2. **Gated CDK Updates (`deploy-infra.yml`)**:
   - Triggered on pushes to `main` affecting `infra/`.
   - Job 1 (`diff`) uses read-only `GithubCdkDiffRole` to publish `cdk diff` in the GitHub Actions summary.
   - Job 2 (`deploy`) targets the `cdk-approval` GitHub Environment and waits for `MatteoLibrizzi` to click **Approve and deploy** before GitHub mints the OIDC token accepted by `GithubCdkDeployRole`.
   - Invite Stefano to the repository with **Write** permission (not Admin) so Environment reviewer rules remain locked.

## Full Teardown

From your laptop:

```bash
aws login --profile personal
cd infra && npm run destroy
```
