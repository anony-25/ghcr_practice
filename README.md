Start here: [Manual GHCR lab](./PRACTICE.md). This checkout already has an origin and initial commit.

# Student directory | GHCR practice lab

Use PowerShell from this folder. Docker Desktop (Linux containers) and Git are enough.
This is its own repository, separate from the Java CLI one level up.

## 1. Build locally (slides 3-5, 10-13, 17-19)

    ./setup.ps1
    docker compose build
    docker compose pull database
    docker compose up -d --no-build --pull never
    docker compose ps

Visit http://localhost:3000 and add a fictional student. If the API is still starting, click Retry.
Check http://localhost:8080/api/students for the same row as JSON.
React sends /api requests to Nginx (3000:80), which forwards them to backend:8080.
Spring Boot uses JDBC to reach database:3306 on the Compose network.
MySQL stores studentdb in the records volume. The browser never needs database credentials.

    docker compose down
    docker compose up -d --no-build --pull never

Refresh: the row should still exist. Remove it in the UI. Do not use down -v unless you want to erase the lab data.
Keep .env private and retain the same password for the lifetime of the volume.

## 2. Put this folder on GitHub

Repository: https://github.com/anony-25/ghcr_practice. The anonymous Git URL exercise requires a public repository.

    $owner = 'anony-25'.ToLowerInvariant()
    $repo = "https://github.com/$owner/ghcr_practice.git"
    git status --short
    git check-ignore .env
    git add .
    git diff --cached --name-only
    git commit -m "Build student directory lab"
    # Only for a new local repository without an origin: git remote add origin $repo
    git push -u origin main

Check that .env is ignored and absent from the staged list before committing.
Publishing is manual. In GitHub Actions, open Test and publish student images and select Run workflow only when you want an automated release. It builds both images, tests a write and read through Nginx, then publishes commit SHA and rolling v1 tags using GITHUB_TOKEN. Check your GitHub profile under Packages. If a package already exists, grant this repository Actions write access in its package settings.

## 3. Compare direct Git build and clone (slides 6-13)

Use the $repo variable above after pushing. Both demos run the same API without MySQL, using temporary H2 memory storage.

    docker build -t student-direct:v1 $repo
    docker run -d --name student-direct -p 127.0.0.1:8081:8080 student-direct:v1
    git clone $repo ../student-lab-copy
    Push-Location ../student-lab-copy
    docker build -t student-clone:v1 .
    docker run -d --name student-clone -p 127.0.0.1:8082:8080 student-clone:v1
    Pop-Location
    docker images
    docker ps

Open http://localhost:8081 and http://localhost:8082. The dot means the current directory.
Edit the home message in the clone and rebuild to compare. The direct build sees only pushed code.

## 4. Manual GHCR practice (slides 14-16)

Use a GitHub personal access token (classic) with write:packages and read:packages as the password at the Docker prompt. Never paste it into source code or chat.
Use a separate demo tag so the workflow's v1 stays intact.

    docker login ghcr.io -u $owner
    $image = "ghcr.io/$owner/student-api:practice"
    docker build --label "org.opencontainers.image.source=https://github.com/$owner/ghcr_practice" -t $image .
    docker push $image
    docker image rm $image
    docker pull $image
    docker run -d --name student-pulled -p 127.0.0.1:8083:8080 $image

Visit http://localhost:8083/api/students. Expect [] initially. This standalone demo uses H2.
Public images can be pulled anonymously. Private images require package access and read:packages.

## 5. Run both published images without building (slide 20)

After Actions succeeds, use the same PowerShell session:

    docker compose down
    $env:GHCR_OWNER = $owner
    $env:IMAGE_TAG = 'v1'
    docker compose config --images
    docker compose pull
    docker compose up -d --no-build --pull never

Open http://localhost:3000 again. To roll back, set IMAGE_TAG to a published full commit SHA and repeat pull and up.
For local builds again, clear the overrides with Remove-Item Env:GHCR_OWNER,Env:IMAGE_TAG before repeating step 1.

## 6. Optional Ubuntu EC2 exercise (slide 21)

An instance and public IP may cost money. Launch Ubuntu with a key pair. Allow SSH (22) and HTTP (80) only from your IP for this unauthenticated lab. Do not expose MySQL.
Connect with ssh -i your-key.pem ubuntu@PUBLIC_IP. On Ubuntu:

    sudo apt-get update
    sudo apt-get install -y docker.io
    sudo systemctl enable --now docker
    owner=anony-25
    sudo docker login ghcr.io -u "$owner"
    sudo docker pull ghcr.io/$owner/student-api:v1
    sudo docker run -d --name campus-demo -p 80:8080 ghcr.io/$owner/student-api:v1

Visit http://PUBLIC_IP/ and /api/students. This demonstrates the single-container slide, not persistent storage.
Remove the demo with sudo docker rm -f campus-demo, log out with sudo docker logout ghcr.io and terminate the instance when finished.

## Inspect and clean up (slide 9)

    docker ps -a
    docker compose logs --tail 30 backend frontend
    docker logs student-pulled
    docker stop student-direct student-clone student-pulled
    docker rm student-direct student-clone student-pulled
    docker rmi student-direct:v1 student-clone:v1
    docker compose down
    docker logout ghcr.io

Only clean up demos you started. For a port conflict, change the host port (left side).
For a name conflict, inspect the existing container before choosing a new name.
For a missing Dockerfile, check the working directory and Git branch.
For denied pulls, check the lowercase owner, tag, package visibility and login.
