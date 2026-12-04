package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

func main() {
	skipBuild := flag.Bool("sync-only", false, "deploy existing frontend build without rebuilding")
	flag.Parse()

	if !*skipBuild {
		log.Println("Building AskMe static frontend...")
		npmCmd := "npm"
		if _, err := exec.LookPath("npm.cmd"); err == nil {
			npmCmd = "npm.cmd"
		}
		buildCmd := exec.Command(npmCmd, "run", "build")
		buildCmd.Dir = "frontend"
		buildCmd.Stdout = os.Stdout
		buildCmd.Stderr = os.Stderr
		if err := buildCmd.Run(); err != nil {
			log.Fatalf("frontend build failed: %v", err)
		}
	}

	var netlifySite, allowedOrigin string
	if data, err := os.ReadFile("inputs.local.json"); err == nil {
		var in struct {
			NetlifySiteName string `json:"netlify_site_name"`
			AllowedOrigin   string `json:"allowed_origin"`
		}
		if err := json.Unmarshal(data, &in); err == nil {
			netlifySite = strings.TrimSpace(in.NetlifySiteName)
			allowedOrigin = strings.TrimSpace(in.AllowedOrigin)
		}
	}

	netPath, err := exec.LookPath("netlify")
	if err != nil {
		log.Fatalf("netlify cli not found on PATH: %v", err)
	}
	deployArgs := []string{"deploy", "--prod", "--dir=" + filepath.Join("frontend", "build")}
	if netlifySite != "" {
		deployArgs = append(deployArgs, "--site="+netlifySite)
	}
	cmd := exec.Command(netPath, deployArgs...)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		log.Fatalf("netlify deploy failed: %v", err)
	}

	fmt.Println("\nAskMe deployment completed")
	if allowedOrigin != "" {
		fmt.Printf("Frontend URL: %s\n", allowedOrigin)
	} else if netlifySite != "" {
		fmt.Printf("Frontend URL: https://%s.netlify.app\n", netlifySite)
	}

	/*
		Optional AWS serverless deployment steps (disabled to avoid AWS billing).
		To re-enable AWS deployment:
		1. Uncomment infra/main.tf and infra/outputs.tf.
		2. Run: go run ./cmd/build -frontend
		3. Run: terraform -chdir=infra init && terraform -chdir=infra plan -out=tfplan && terraform -chdir=infra apply -auto-approve tfplan
		4. Read terraform outputs (api_url, user_pool_id, user_pool_client_id, region) into frontend/build/config.json.
		5. Sync frontend/build to S3 and invalidate CloudFront, or update CSP connect-src in frontend/build/_headers and deploy to Netlify.
	*/
}
