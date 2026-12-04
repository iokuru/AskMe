package main

import (
	"fmt"
)

func main() {
	fmt.Println("AskMe AWS go-live automation is disabled by default (zero-cost standalone mode active).")
	fmt.Println("To deploy the standalone frontend to Netlify with zero AWS costs, run: go run ./cmd/deploy")
	fmt.Println("To re-enable full AWS Terraform + Lambda deployment, follow the steps in DEPLOY.md and uncomment the AWS block below and in infra/main.tf.")

	/*
		Optional AWS Go-Live workflow (commented out to prevent accidental AWS billing):

		1. Uncomment module blocks in infra/main.tf and outputs in infra/outputs.tf.
		2. Copy inputs.example.json to inputs.local.json and set aws_profile, aws_region, caregiver_email, budget_alert_email.
		3. Verify prerequisites:
		   go run ./cmd/preflight
		4. Compile ARM64 Lambdas and frontend bundle:
		   go run ./cmd/build -frontend
		5. Provision infrastructure with Terraform:
		   terraform -chdir=infra init
		   terraform -chdir=infra apply -auto-approve
		6. Store Telegram credentials (optional) in SSM Parameter Store under /askme/telegram_*.
		7. Update frontend/public/config.json with Terraform outputs (api_url, user_pool_id, user_pool_client_id, region)
		   and deploy frontend/build to Netlify or S3 + CloudFront.
		8. Provision initial Cognito caregiver user and run smoke verification:
		   go run ./cmd/smoke -live
	*/
}
