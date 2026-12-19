# Load the Scaleway API key from the macOS Keychain into this shell.
# Usage (zsh or bash, from the repository root): source infra/scripts/scw-env.sh
# Store the values once with (each command prompts for the value):
#   security add-generic-password -U -s portfolio-scaleway -a access_key -w
#   security add-generic-password -U -s portfolio-scaleway -a secret_key -w
#   security add-generic-password -U -s portfolio-scaleway -a project_id -w

# Reads one item of the portfolio-scaleway Keychain service.
# $1: the item's account name (access_key, secret_key or project_id).
# Prints the stored value; fails when the item is missing.
_scw_item() {
  security find-generic-password -s portfolio-scaleway -a "$1" -w 2>/dev/null
}

if SCW_ACCESS_KEY="$(_scw_item access_key)" && SCW_SECRET_KEY="$(_scw_item secret_key)"; then
  export SCW_ACCESS_KEY SCW_SECRET_KEY
  # The S3 backend of the Terraform state reads the same key under the AWS names.
  export AWS_ACCESS_KEY_ID="$SCW_ACCESS_KEY" AWS_SECRET_ACCESS_KEY="$SCW_SECRET_KEY"
  if SCW_DEFAULT_PROJECT_ID="$(_scw_item project_id)"; then
    export SCW_DEFAULT_PROJECT_ID TF_VAR_project_id="$SCW_DEFAULT_PROJECT_ID"
  fi
  echo "Scaleway key loaded from the Keychain (${SCW_ACCESS_KEY:0:7}…)."
else
  echo "No Scaleway key in the Keychain (service portfolio-scaleway): see infra/README.md." >&2
fi
unset -f _scw_item
