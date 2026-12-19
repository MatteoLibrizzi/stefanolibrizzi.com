# Infrastructure & Billing Guardrails

This stack runs in AWS (`eu-west-2`) and is defined in `infra/lib/portfolio-stack.ts` without `CDKToolkit` bootstrap assets (`LegacyStackSynthesizer`). Running `cdk destroy` deletes every resource in the stack and leaves zero staging buckets or roles behind.

## Architecture & Cost Controls

- **Static Hosting**: Private S3 bucket (`PortfolioBucket`, prefix `/site`) served via CloudFront Origin Access Control (`PriceClass_100`). An inline Python custom resource empties the bucket on stack deletion so `cdk destroy` succeeds in one command.
- **Serverless API**: CloudFront forwards `/api/*` with caching disabled to HTTP API Gateway (`$default` stage) and an `arm64` Python 3.12 Lambda (`256 MB`, `10 s` timeout, 14-day CloudWatch log retention).
- **Rate Limiting**: HTTP API Gateway enforces a steady limit of `10 req/s` and a burst cap of `25` at the edge.
- **Estimated Idle Cost**: `$0.00` to `$0.10/month` under normal portfolio traffic.

## Two-Tier GitHub Actions Security Model

1. **Routine App Deploys (`deploy-app.yml`)**:
   - Triggered on pushes to `main` affecting `frontend/` or `backend/`.
   - Uses `GithubAppDeployRole`, scoped strictly to S3 object sync, CloudFront invalidation, and `lambda:UpdateFunctionCode` on this single function. It cannot create AWS resources or raise memory, timeout, or rate limits.
2. **Gated CDK Updates (`deploy-infra.yml`)**:
   - Triggered on pushes to `main` affecting `infra/`.
   - Job 1 (`diff`) uses read-only `GithubCdkDiffRole` to publish `cdk diff` in the GitHub Actions summary.
   - Job 2 (`deploy`) targets the `cdk-approval` GitHub Environment and waits for `MatteoLibrizzi` to click **Approve and deploy** before GitHub mints the OIDC token accepted by `GithubCdkDeployRole`.
   - Invite Stefano to the repository with **Write** permission (not Admin) so Environment reviewer rules remain locked.

## Connecting `stefanolibrizzi.com` Later

CloudFront requires custom-domain TLS certificates in `us-east-1`:

1. Request a public ACM certificate in **`us-east-1`** for `stefanolibrizzi.com` and `www.stefanolibrizzi.com`, and complete DNS CNAME validation at your domain registrar.
2. Set GitHub Repository Variables `CUSTOM_DOMAIN_NAME=stefanolibrizzi.com` and `ACM_CERTIFICATE_ARN=<us-east-1-cert-arn>` (and mirror them in `~/.config/stefanolibrizzi/deploy.env` for local CLI runs).
3. Run the `Deploy Infrastructure (CDK)` workflow (or `./infra/cdk.sh deploy`) and approve it.
4. Point `stefanolibrizzi.com` (`ALIAS` / `ANAME` / flattened `CNAME`) and `www.stefanolibrizzi.com` (`CNAME`) to the `WebsiteUrl` CloudFront domain.

## Full Teardown

From your laptop:

```bash
aws login --profile personal
cd infra && npm run destroy
```
