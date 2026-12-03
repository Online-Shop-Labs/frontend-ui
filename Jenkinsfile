

pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 45, unit: 'MINUTES')
        skipDefaultCheckout(true)
    }

    environment {
        AWS_REGION       = 'ap-south-2'
        AWS_ACCOUNT_ID   = '687159378885'
        ECR_REPOSITORY   = 'cartnova/web-ui'
        ECR_REGISTRY     = '687159378885.dkr.ecr.ap-south-2.amazonaws.com'
        IMAGE_NAME       = '687159378885.dkr.ecr.ap-south-2.amazonaws.com/cartnova/web-ui'
        K8S_NAMESPACE    = 'dev'
        K8S_DEPLOYMENT   = 'web-ui'
        HELM_RELEASE     = 'web-ui'
        HELM_CHART       = 'web-ui'
        SONAR_PROJECT_KEY = 'cartnova-frontend-ui'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm

                sh '''
                    set -eu
                    echo "======================================"
                    echo "CARTNOVA FRONTEND - SOURCE CHECKOUT"
                    echo "======================================"
                    echo "Repository: frontend-ui"
                    echo "Branch: ${BRANCH_NAME:-main}"
                    echo "Commit: $(git rev-parse --short HEAD)"
                    echo "Workspace: $WORKSPACE"

                    test -f package.json
                    test -f Dockerfile
                    test -f nginx.conf
                    test -f src/main.jsx

                    echo "Frontend source files verified."
                '''
            }
        }

        stage('Frontend Build and Unit Tests') {
            steps {
                sh '''
                    set -eu

                    echo "======================================"
                    echo "NODE.JS ENVIRONMENT"
                    echo "======================================"

                    node --version
                    npm --version

                    echo
                    echo "Installing frontend dependencies..."
                    npm install --no-audit --no-fund

                    echo
                    echo "Running frontend unit tests..."
                    npm test

                    echo
                    echo "Building production frontend..."
                    npm run build

                    echo
                    echo "Validating production output..."
                    test -s dist/index.html
                    test -d dist/assets

                    echo "Frontend tests and production build completed."
                '''
            }
        }

        stage('SonarQube Analysis') {
            steps {
                script {
                    def scannerHome = tool 'CartNova-SonarScanner'

                    withSonarQubeEnv('CartNova-SonarQube') {
                        sh """
                            set -eu

                            "${scannerHome}/bin/sonar-scanner" \
                              -Dsonar.projectKey=${SONAR_PROJECT_KEY} \
                              -Dsonar.projectName=CartNova-Frontend-UI \
                              -Dsonar.sources=src \
                              -Dsonar.tests=src \
                              -Dsonar.test.inclusions=src/**/*.test.js,src/**/*.test.jsx \
                              -Dsonar.exclusions=src/**/*.test.js,src/**/*.test.jsx \
                              -Dsonar.sourceEncoding=UTF-8
                        """
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 10, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Trivy Filesystem Scan') {
            steps {
                sh '''
                    set -eu

                    echo "======================================"
                    echo "TRIVY FILESYSTEM SECURITY SCAN"
                    echo "======================================"

                    trivy fs \
                      --scanners vuln,misconfig,secret \
                      --severity HIGH,CRITICAL \
                      --exit-code 0 \
                      --no-progress \
                      .
                '''
            }
        }

        stage('Docker Build') {
            steps {
                sh '''
                    set -eu

                    echo "======================================"
                    echo "BUILDING FRONTEND DOCKER IMAGE"
                    echo "======================================"

                    docker build \
                      --pull \
                      --tag "${IMAGE_NAME}:${BUILD_NUMBER}" \
                      .

                    docker image inspect "${IMAGE_NAME}:${BUILD_NUMBER}" \
                      --format 'Image ID: {{.Id}}'

                    echo "Docker image build completed."
                '''
            }
        }

        stage('Trivy Image Scan') {
            steps {
                sh '''
                    set -eu

                    echo "======================================"
                    echo "TRIVY DOCKER IMAGE SCAN"
                    echo "======================================"

                    trivy image \
                      --scanners vuln \
                      --severity HIGH,CRITICAL \
                      --exit-code 0 \
                      --no-progress \
                      "${IMAGE_NAME}:${BUILD_NUMBER}"
                '''
            }
        }

        stage('Push Image to AWS ECR') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'cartnova-aws-credentials',
                        usernameVariable: 'AWS_ACCESS_KEY_ID',
                        passwordVariable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set -eu

                        export AWS_DEFAULT_REGION="$AWS_REGION"
                        export AWS_EC2_METADATA_DISABLED=true

                        echo "======================================"
                        echo "AWS IDENTITY VALIDATION"
                        echo "======================================"

                        aws sts get-caller-identity

                        echo
                        echo "Authenticating with ECR..."

                        aws ecr get-login-password \
                          --region "$AWS_REGION" |
                          docker login \
                            --username AWS \
                            --password-stdin "$ECR_REGISTRY"

                        echo
                        echo "Pushing immutable build image..."

                        docker push "${IMAGE_NAME}:${BUILD_NUMBER}"

                        echo
                        echo "Verifying image in ECR..."

                        aws ecr describe-images \
                          --repository-name "$ECR_REPOSITORY" \
                          --image-ids imageTag="$BUILD_NUMBER" \
                          --region "$AWS_REGION"

                        echo "ECR image push and verification completed."
                    '''
                }
            }
        }

        stage('Prepare Kubernetes Access') {
            steps {
                withCredentials([
                    string(
                        credentialsId: 'cartnova-k3s-deployer-token',
                        variable: 'K3S_TOKEN'
                    )
                ]) {
                    sh '''
                        set -eu

                        echo "======================================"
                        echo "PREPARING KUBERNETES ACCESS"
                        echo "======================================"

                        export KUBECONFIG="$WORKSPACE/.kubeconfig"

                        test -s /etc/jenkins/kubernetes/server-ca.crt

                        kubectl config set-cluster cartnova-k3s \
                          --server=https://127.0.0.1:6443 \
                          --certificate-authority=/etc/jenkins/kubernetes/server-ca.crt \
                          --embed-certs=true

                        kubectl config set-credentials jenkins-deployer \
                          --token="$K3S_TOKEN"

                        kubectl config set-context cartnova-dev \
                          --cluster=cartnova-k3s \
                          --user=jenkins-deployer \
                          --namespace="$K8S_NAMESPACE"

                        kubectl config use-context cartnova-dev

                        kubectl auth can-i get pods --namespace="$K8S_NAMESPACE"
                        kubectl auth can-i create secrets --namespace="$K8S_NAMESPACE"

                        kubectl get pods --namespace="$K8S_NAMESPACE"

                        echo "Kubernetes access configured."
                    '''
                }
            }
        }

        stage('Prepare ECR Image Pull Secret') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'cartnova-aws-credentials',
                        usernameVariable: 'AWS_ACCESS_KEY_ID',
                        passwordVariable: 'AWS_SECRET_ACCESS_KEY'
                    ),
                    string(
                        credentialsId: 'cartnova-k3s-deployer-token',
                        variable: 'K3S_TOKEN'
                    )
                ]) {
                    sh '''
                        set -eu

                        export AWS_DEFAULT_REGION="$AWS_REGION"
                        export AWS_EC2_METADATA_DISABLED=true
                        export KUBECONFIG="$WORKSPACE/.kubeconfig"

                        echo "Refreshing ECR image pull secret..."

                        ECR_PASSWORD="$(aws ecr get-login-password --region "$AWS_REGION")"
                        export ECR_PASSWORD

                        kubectl create secret docker-registry cartnova-ecr-secret \
                          --namespace="$K8S_NAMESPACE" \
                          --docker-server="$ECR_REGISTRY" \
                          --docker-username=AWS \
                          --docker-password="$ECR_PASSWORD" \
                          --dry-run=client -o yaml |
                          kubectl apply -f -

                        unset ECR_PASSWORD

                        echo "ECR image pull secret is ready."
                    '''
                }
            }
        }

        stage('Deploy Frontend to Kubernetes Dev') {
            steps {
                sh '''
                    set -eu

                    export KUBECONFIG="$WORKSPACE/.kubeconfig"

                    echo "======================================"
                    echo "PREPARING HELM CHART"
                    echo "======================================"

                    rm -rf "$WORKSPACE/helm-charts"

                    git clone --depth 1 \
                      https://github.com/Online-Shop-Labs/helm-charts.git \
                      "$WORKSPACE/helm-charts"

                    helm lint "$WORKSPACE/helm-charts/$HELM_CHART"

                    helm template "$HELM_RELEASE" \
                      "$WORKSPACE/helm-charts/$HELM_CHART" \
                      --namespace "$K8S_NAMESPACE" \
                      --set image.repository="$IMAGE_NAME" \
                      --set image.tag="$BUILD_NUMBER" \
                      > "$WORKSPACE/web-ui-rendered.yaml"

                    echo "Rendered Helm manifest successfully."

                    echo
                    echo "Deploying frontend..."

                    helm upgrade --install "$HELM_RELEASE" \
                      "$WORKSPACE/helm-charts/$HELM_CHART" \
                      --namespace "$K8S_NAMESPACE" \
                      --set image.repository="$IMAGE_NAME" \
                      --set image.tag="$BUILD_NUMBER" \
                      --wait \
                      --timeout 5m

                    echo "Frontend Helm deployment completed."
                '''
            }
        }

        stage('Verify Kubernetes Deployment') {
            steps {
                sh '''
                    set -eu

                    export KUBECONFIG="$WORKSPACE/.kubeconfig"

                    echo "======================================"
                    echo "FRONTEND DEPLOYMENT VERIFICATION"
                    echo "======================================"

                    kubectl rollout status \
                      "deployment/$K8S_DEPLOYMENT" \
                      --namespace="$K8S_NAMESPACE" \
                      --timeout=180s

                    echo
                    echo "Deployment:"
                    kubectl get deployment "$K8S_DEPLOYMENT" \
                      --namespace="$K8S_NAMESPACE"

                    echo
                    echo "Pods:"
                    kubectl get pods \
                      --namespace="$K8S_NAMESPACE" \
                      -l app.kubernetes.io/name=web-ui \
                      -o wide

                    echo
                    echo "Service:"
                    kubectl get service web-ui \
                      --namespace="$K8S_NAMESPACE"

                    echo
                    echo "Ingress:"
                    kubectl get ingress web-ui \
                      --namespace="$K8S_NAMESPACE"

                    echo
                    echo "Frontend deployment verification completed."
                '''
            }
        }
    }

    post {
        always {
            sh '''
                set +e

                echo "======================================"
                echo "PIPELINE CLEANUP"
                echo "======================================"

                rm -f "$WORKSPACE/.kubeconfig"
                rm -f "$WORKSPACE/web-ui-rendered.yaml"

                docker image rm \
                  "${IMAGE_NAME}:${BUILD_NUMBER}" \
                  >/dev/null 2>&1 || true

                echo "Temporary Kubernetes credentials removed."
            '''
        }

        success {
            echo 'CartNova frontend-ui pipeline completed successfully.'
            echo 'Frontend image pushed to ECR and deployed to K3s dev.'
        }

        failure {
            echo 'CartNova frontend-ui pipeline failed. Check the failed stage logs.'
        }
    }
}
