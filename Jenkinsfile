pipeline {
    agent any

    parameters {
        string(name: 'DEPLOY_PATH', defaultValue: 'C:\\inetpub\\wwwroot\\HireMeAI', description: 'Destination path on the VPS')
        string(name: 'IIS_SITE_NAME', defaultValue: 'HireMeAI', description: 'Name of the IIS site to restart')
        string(name: 'IIS_PORT', defaultValue: '80', description: 'Port for the IIS site')
        booleanParam(name: 'RUN_MIGRATIONS', defaultValue: false, description: 'Whether to run EF Core migrations')
    }

    environment {
        DOTNET_CLI_TELEMETRY_OPTOUT = '1'
        NODE_ENV = 'production'
    }

    stages {
        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/3abdeen/HireMeAI.git'
            }
        }

        stage('Verify Environment') {
            steps {
                bat 'dotnet --version'
                bat 'node --version'
                bat 'npm --version'
            }
        }

        stage('Restore & Build') {
            steps {
                echo 'Restoring and Building .NET Solution...'
                bat 'dotnet restore ai.sln'
                bat 'dotnet build ai.sln --configuration Release'
            }
        }

        stage('Database Migrations') {
            when {
                expression { return params.RUN_MIGRATIONS }
            }
            steps {
                echo 'Applying EF Core Migrations...'
                // Ensure dotnet-ef tool is installed: dotnet tool install --global dotnet-ef
                bat 'dotnet ef database update --project Infrastructure --startup-project API --configuration Release'
            }
        }

        stage('Publish') {
            steps {
                echo 'Publishing Backend and Frontend...'
                // This command automatically runs npm install and npm run build due to .csproj configuration
                bat "dotnet publish API/API.csproj -c Release -o ${WORKSPACE}\\publish"
            }
        }

        stage('Deploy') {
            steps {
                echo "Deploying to ${params.DEPLOY_PATH}..."
                
                script {
                    // Use PowerShell for robust IIS management
                    powershell """
                        # 1. Ensure Deployment Directory Exists
                        if (!(Test-Path -Path '${params.DEPLOY_PATH}')) {
                            Write-Host "Creating directory: ${params.DEPLOY_PATH}"
                            New-Item -ItemType Directory -Path '${params.DEPLOY_PATH}' -Force
                        }

                        # 2. Check IIS Site and Manage Lifecycle
                        \$siteName = '${params.IIS_SITE_NAME}'
                        \$physicalPath = '${params.DEPLOY_PATH}'
                        
                        Import-Module WebAdministration
                        
                        if (Get-Website -Name \$siteName -ErrorAction SilentlyContinue) {
                            Write-Host "Site '\$siteName' exists. Stopping site..."
                            Stop-Website -Name \$siteName
                            
                            # Small delay to ensure files are released
                            Start-Sleep -Seconds 2
                        } else {
                            Write-Host "Site '\$siteName' does not exist. Creating site... on port ${params.IIS_PORT}"
                            New-Website -Name \$siteName -PhysicalPath \$physicalPath -Port ${params.IIS_PORT} -Force
                        }

                        # 3. Copy files (xcopy from Workspace publish to Deploy Path)
                        # We use xcopy via cmd inside here or just Copy-Item
                        Write-Host "Copying files to production..."
                        Copy-Item -Path '${WORKSPACE}\\publish\\*' -Destination \$physicalPath -Recurse -Force
                        
                        # 4. Start Site
                        Write-Host "Starting IIS Site: \$siteName..."
                        Start-Website -Name \$siteName
                    """
                }
            }
        }
    }

    post {
        success {
            echo 'Deployment Successful!'
        }
        failure {
            echo 'Deployment Failed. Check logs for details.'
        }
    }
}
