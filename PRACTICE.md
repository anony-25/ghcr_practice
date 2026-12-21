# Manual GHCR lab for anony-25

Use Docker Desktop with Linux containers. Run the commands yourself in one PowerShell window. Stop at any error. Your original project is one directory above this repository; run these commands here instead.

## 1. Push your source change

The initial commit is already on GitHub. This change makes the workflow manual only. Review the diff before pushing. Confirm that the remote is anony-25/ghcr_practice and .env is ignored.

    Set-Location D:\S30\DevOps\Day_4_docker\ghcr
    git remote -v
    git status -sb
    git check-ignore .env
    git diff
    git add .github/workflows/publish.yml README.md PRACTICE.md
    git diff --cached --stat
    git commit -m "Practice manual GHCR publishing"
    git push origin main

Check https://github.com/anony-25/ghcr_practice/actions for the initial run. It may already have published v1. This new workflow only runs when you click Run workflow. Git push transfers files, not Docker images.

## 2. Build both images and test locally

The local .env already exists. On a new clone run ./setup.ps1 first. Set these variables again in any new terminal. Use practice2, practice3 etc. on future attempts.

    $env:GHCR_OWNER = 'anony-25'
    $env:IMAGE_TAG = 'practice1'
    docker compose config --images
    docker compose build backend frontend
    docker compose pull database
    docker compose up -d --no-build --pull never
    docker compose ps

Expected: ghcr.io/anony-25/student-api:practice1, ghcr.io/anony-25/student-web:practice1 and mysql:8.4. Compose tags both builds for you. Open http://localhost:3000, add a fictional student and verify it at http://localhost:8080/api/students. Allow a few seconds for startup. This replaces the earlier lab containers but keeps the database volume.

## 3. Authenticate to the registry

Sign into GitHub as anony-25. Visit https://github.com/settings/tokens and generate a classic personal access token with write:packages and read:packages. Set an expiration. You do not need delete:packages. Use the token only at the password prompt; never put it in Git, .env or chat.

    docker login ghcr.io -u anony-25

Expect Login Succeeded. Git sign-in and Docker registry sign-in are separate.

## 4. Publish the images yourself

    docker push ghcr.io/anony-25/student-api:practice1
    docker push ghcr.io/anony-25/student-web:practice1

Each push should print a digest. Check https://github.com/anony-25?tab=packages for both packages and their practice1 tags. Leave visibility private unless you want public access. Do not push MySQL. Alternatively, docker compose push backend frontend performs both pushes.

## 5. Prove the registry works

Only after both pushes succeed, stop this stack and remove only your local practice tags. Do not use down -v: it removes the database volume.

    docker compose down
    docker image rm ghcr.io/anony-25/student-api:practice1 ghcr.io/anony-25/student-web:practice1
    docker compose pull backend frontend
    docker compose up -d --no-build --pull never
    docker compose ps
    Invoke-RestMethod http://localhost:3000/api/students

Refresh the UI. Your student should remain. The images came from GHCR; your data came from the local MySQL volume. Cached layers are normal.

## 6. Compare Git URL and local clone builds

For a public repository, run these standalone API demos. Private repositories need Git authentication for the build context; use the authenticated clone method instead of putting a token in the URL.

    $repo = 'https://github.com/anony-25/ghcr_practice.git'
    docker build -t lab-direct:v1 $repo
    docker run -d --name lab-direct -p 127.0.0.1:8081:8080 lab-direct:v1
    git clone $repo ../ghcr-clone
    docker build -t lab-clone:v1 ../ghcr-clone
    docker run -d --name lab-clone -p 127.0.0.1:8082:8080 lab-clone:v1
    docker run -d --name lab-pulled -p 127.0.0.1:8083:8080 ghcr.io/anony-25/student-api:practice1

Visit localhost ports 8081, 8082 and 8083 at /api/students. These isolated demos use in-memory H2, not the Compose database. Use a fresh clone directory if repeating.

## 7. Inspect and clean up

    docker compose logs --tail 30 backend frontend
    docker logs lab-pulled
    docker stop lab-direct lab-clone lab-pulled
    docker rm lab-direct lab-clone lab-pulled
    docker compose down
    docker logout ghcr.io

Skip commands for demos you did not start. For denied pushes check account, package write access and token scopes. For missing tags check the owner and tag with docker compose config --images. For a port conflict inspect docker ps. For optional EC2 practice see README section 6; use practice1 instead of v1 if you published manually.
