pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    environment {
        DEPLOY_HOST = '186.244.167.91'
        APP_ROOT = '/var/www/faima-his-frontend'
        APP_NAME = 'FAIMA-HIS-frontend'
        APP_PORT = '3005'
        TEST_PORT = '3006'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Validate Source') {
            steps {
                powershell '''
                    $ErrorActionPreference = 'Stop'

                    if (!(Test-Path 'package.json')) {
                        throw 'package.json missing'
                    }

                    if (!(Test-Path 'package-lock.json')) {
                        throw 'package-lock.json missing'
                    }

                    $tracked = @(git ls-files)
                    $badEnv = @($tracked | Where-Object {
                        ($_ -match '(^|/)\\.env($|\\.)') -and
                        ($_ -notmatch '\\.example$')
                    })

                    if ($badEnv.Count -gt 0) {
                        throw 'Tracked environment file detected'
                    }

                    Write-Host 'Source validation completed.'
                '''
            }
        }

        stage('Package Source') {
            steps {
                powershell '''
                    $ErrorActionPreference = 'Stop'

                    if (Test-Path 'frontend-source.zip') {
                        Remove-Item 'frontend-source.zip' -Force
                    }

                    git archive --format=zip `
                        --output=frontend-source.zip HEAD

                    if ($LASTEXITCODE -ne 0) {
                        throw 'Source packaging failed'
                    }

                    if (!(Test-Path 'frontend-source.zip')) {
                        throw 'Archive was not created'
                    }

                    Write-Host 'Package created successfully.'
                '''

                archiveArtifacts artifacts: 'frontend-source.zip',
                    fingerprint: true
            }
        }

        stage('Test SSH Connection') {
            steps {
                withCredentials([
                    sshUserPrivateKey(
                        credentialsId: 'ubuntu-deploy-key',
                        keyFileVariable: 'SSH_KEY',
                        usernameVariable: 'SSH_USER'
                    ),
                    file(
                        credentialsId: 'ubuntu-known-hosts',
                        variable: 'KNOWN_HOSTS_FILE'
                    )
                ]) {
                    powershell '''
                        $ErrorActionPreference = 'Stop'

                        $target = "$($env:SSH_USER)@$($env:DEPLOY_HOST)"

                        $sshOptions = @(
                            '-i', $env:SSH_KEY,
                            '-o', "UserKnownHostsFile=$($env:KNOWN_HOSTS_FILE)",
                            '-o', 'StrictHostKeyChecking=yes',
                            '-o', 'BatchMode=yes',
                            '-o', 'ConnectTimeout=15'
                        )

                        & ssh.exe @sshOptions $target `
                            'echo SSH connection successful'

                        if ($LASTEXITCODE -ne 0) {
                            throw 'SSH connection failed'
                        }
                    '''
                }
            }
        }

        stage('Deploy to Ubuntu') {
            steps {
                script {
                    writeFile file: 'deploy.sh', text: '''#!/usr/bin/env bash
set -Eeuo pipefail

BUILD_ID="${1:?Build number required}"

APP_ROOT="/var/www/faima-his-frontend"
APP_NAME="FAIMA-HIS-frontend"
APP_PORT="3005"
TEST_PORT="3006"

SHARED_ENV="${APP_ROOT}/shared/.env"
ARCHIVE="/tmp/frontend-source-${BUILD_ID}.zip"
RELEASE="${APP_ROOT}/releases/${BUILD_ID}"
CURRENT="${APP_ROOT}/current"
TEST_NAME="${APP_NAME}-test-${BUILD_ID}"

PRODUCTION_FALLBACK="/var/www/html/FAIMA-HIS-frontend"

test -f "$ARCHIVE"
test -f "$SHARED_ENV"
test -d "${APP_ROOT}/releases"

# Load Node.js/npm for the hims SSH account.
if [[ -s "$HOME/.nvm/nvm.sh" ]]; then
    source "$HOME/.nvm/nvm.sh"
fi

command -v node
command -v npm
command -v unzip

if [[ -e "$RELEASE" ]]; then
    echo "Release already exists: $RELEASE"
    exit 1
fi

mkdir -p "$RELEASE"
unzip -q "$ARCHIVE" -d "$RELEASE"

test -f "${RELEASE}/package.json"
test -f "${RELEASE}/package-lock.json"

# Use the separately preserved production environment.
ln -s "$SHARED_ENV" "${RELEASE}/.env"

cd "$RELEASE"

# Build and validate before touching production.
npm ci
npm run i18n:check
npm run lint
npm run build

# Start a temporary test instance on port 3006.
# The current production instance remains on port 3005.
sudo -n /usr/bin/pm2 start \
    "${RELEASE}/node_modules/next/dist/bin/next" \
    --name "$TEST_NAME" \
    --cwd "$RELEASE" \
    --interpreter /usr/bin/node \
    -- start -H 127.0.0.1 -p "$TEST_PORT"

TEST_HEALTHY=0

for i in {1..30}; do
    if curl -fsS --max-time 3 \
        "http://127.0.0.1:${TEST_PORT}/" -o /dev/null; then
        TEST_HEALTHY=1
        break
    fi
    sleep 2
done

sudo -n /usr/bin/pm2 delete "$TEST_NAME" >/dev/null 2>&1 || true

if [[ "$TEST_HEALTHY" -ne 1 ]]; then
    echo "New release failed its pre-deployment health check."
    exit 1
fi

# Save the current target for rollback.
PREVIOUS="$(readlink -f "$CURRENT" 2>/dev/null || true)"

# On the first deployment, the old application is the fallback.
if [[ -z "$PREVIOUS" && -d "$PRODUCTION_FALLBACK" ]]; then
    PREVIOUS="$PRODUCTION_FALLBACK"
fi

if [[ -z "$PREVIOUS" || ! -d "$PREVIOUS" ]]; then
    echo "No valid rollback target found."
    exit 1
fi

start_app() {
    local app_dir="$1"

    sudo -n /usr/bin/pm2 delete "$APP_NAME" \
        >/dev/null 2>&1 || true

    sudo -n /usr/bin/pm2 start /usr/bin/npm \
        --name "$APP_NAME" \
        --cwd "$app_dir" \
        -- start
}

rollback() {
    echo "Rolling back to: $PREVIOUS"

    rm -f "${APP_ROOT}/current.rollback"
    ln -s "$PREVIOUS" "${APP_ROOT}/current.rollback"
    mv -Tf "${APP_ROOT}/current.rollback" "$CURRENT"

    start_app "$PREVIOUS" || true
    sudo -n /usr/bin/pm2 save || true
}

# Atomically point current at the new release.
rm -f "${APP_ROOT}/current.next"
ln -s "$RELEASE" "${APP_ROOT}/current.next"
mv -Tf "${APP_ROOT}/current.next" "$CURRENT"

if ! start_app "$RELEASE"; then
    rollback
    exit 1
fi

HEALTHY=0

for i in {1..30}; do
    if curl -fsS --max-time 3 \
        "http://127.0.0.1:${APP_PORT}/" -o /dev/null; then
        HEALTHY=1
        break
    fi
    sleep 2
done

if [[ "$HEALTHY" -ne 1 ]]; then
    echo "Production health check failed."
    rollback
    exit 1
fi

sudo -n /usr/bin/pm2 save
rm -f "$ARCHIVE"

echo "Deployment successful: $BUILD_ID"
echo "Active release: $RELEASE"
'''

                    withCredentials([
                        sshUserPrivateKey(
                            credentialsId: 'ubuntu-deploy-key',
                            keyFileVariable: 'SSH_KEY',
                            usernameVariable: 'SSH_USER'
                        ),
                        file(
                            credentialsId: 'ubuntu-known-hosts',
                            variable: 'KNOWN_HOSTS_FILE'
                        )
                    ]) {
                        powershell '''
                            $ErrorActionPreference = 'Stop'

                            $target = "$($env:SSH_USER)@$($env:DEPLOY_HOST)"
                            $archiveRemote = "/tmp/frontend-source-$($env:BUILD_NUMBER).zip"
                            $scriptRemote = "/tmp/faima-deploy-$($env:BUILD_NUMBER).sh"

                            $sshOptions = @(
                                '-i', $env:SSH_KEY,
                                '-o', "UserKnownHostsFile=$($env:KNOWN_HOSTS_FILE)",
                                '-o', 'StrictHostKeyChecking=yes',
                                '-o', 'BatchMode=yes',
                                '-o', 'ConnectTimeout=15'
                            )

                            & scp.exe @sshOptions `
                                frontend-source.zip `
                                "${target}:$archiveRemote"

                            if ($LASTEXITCODE -ne 0) {
                                throw 'Archive upload failed'
                            }

                            & scp.exe @sshOptions `
                                deploy.sh `
                                "${target}:$scriptRemote"

                            if ($LASTEXITCODE -ne 0) {
                                throw 'Deployment script upload failed'
                            }

                            & ssh.exe @sshOptions $target `
                                "bash $scriptRemote $($env:BUILD_NUMBER)"

                            if ($LASTEXITCODE -ne 0) {
                                throw 'Remote deployment failed'
                            }
                        '''
                    }
                }
            }
        }
    }

    post {
        success {
            echo 'FAIMA-HIS frontend deployment successful.'
        }

        failure {
            echo 'Deployment failed. Check stage logs.'
        }
    }
}
