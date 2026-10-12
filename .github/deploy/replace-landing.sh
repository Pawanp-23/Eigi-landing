# Runs on the EC2 host (piped over SSH by the deploy workflows).
# Expects IMAGE_TAG, IMAGE_NAME, COMPOSE_FILE, DEPLOY_DIR and Docker Hub credentials in the environment.
# Swaps the landing container on port 3000 for $IMAGE_NAME:$IMAGE_TAG and rolls back if it does not serve the site.
set -euo pipefail
cd "$DEPLOY_DIR"
compose() { docker-compose -p eigi-lp -f "$COMPOSE_FILE" "$@"; }

printf '%s' "$DOCKERHUB_PASSWORD" | docker login -u "$DOCKERHUB_USERNAME" --password-stdin
compose pull

# What is serving port 3000 now: an earlier eigi-lp image, or agent-360's old vaani-lp container.
PREVIOUS_TAG=$(docker inspect --format '{{.Config.Image}}' eigi-lp 2>/dev/null | sed 's/.*://' || true)
OLD_LANDING=$(docker ps -a --format '{{.Names}}' | grep -x vaani-lp || true)
echo "Previous eigi-lp tag: ${PREVIOUS_TAG:-none}; old landing container: ${OLD_LANDING:-none}"

rollback() {
  status=$?
  trap - ERR
  echo "Deploy failed; rolling back"
  docker logs --tail 50 eigi-lp 2>/dev/null || true
  if [ -n "$PREVIOUS_TAG" ]; then
    IMAGE_TAG="$PREVIOUS_TAG" compose up -d --no-build
  else
    docker rm -f eigi-lp 2>/dev/null || true
    [ -n "$OLD_LANDING" ] && docker start vaani-lp
  fi
  exit "$status"
}
trap rollback ERR

# Stop (not delete) the old landing so it can come back if the new one fails.
[ -n "$OLD_LANDING" ] && docker stop vaani-lp
compose up -d --no-build --remove-orphans

healthy() {
  test "$(docker inspect --format '{{.Config.Image}}' eigi-lp)" = "$IMAGE_NAME:$IMAGE_TAG" || return 1
  page=$(curl --fail --silent http://127.0.0.1:3000/careers/) || return 1
  script=$(printf '%s' "$page" | grep -o 'src="/assets/index-[^"]*\.js"' | head -1 | cut -d'"' -f2)
  test -n "$script" && curl --fail --silent --output /dev/null "http://127.0.0.1:3000$script"
}
for attempt in $(seq 1 15); do
  if healthy; then
    trap - ERR
    [ -n "$OLD_LANDING" ] && docker rm vaani-lp
    # Keep only the running tag of this image; older tags would fill the disk.
    docker images "$IMAGE_NAME" --format '{{.Repository}}:{{.Tag}}' | grep -vx "$IMAGE_NAME:$IMAGE_TAG" | xargs -r docker rmi || true
    docker image prune -f
    echo "Landing page deployed: $IMAGE_NAME:$IMAGE_TAG"
    exit 0
  fi
  sleep 2
done
echo "Health check failed for $IMAGE_NAME:$IMAGE_TAG"
false
