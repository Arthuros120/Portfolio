terraform {
  required_version = ">= 1.10"
  required_providers {
    scaleway = { source = "scaleway/scaleway", version = "~> 2.95" }
    ovh      = { source = "ovh/ovh", version = "~> 2.27" }
  }

  # Credentials come from AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY (a Scaleway
  # API key); the skip_* flags turn off checks that only exist on AWS.
  backend "s3" {
    bucket                      = "arthurhamelin-tfstate"
    key                         = "production/terraform.tfstate"
    region                      = "fr-par"
    endpoints                   = { s3 = "https://s3.fr-par.scw.cloud" }
    use_lockfile                = true
    skip_credentials_validation = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_metadata_api_check     = true
    skip_s3_checksum            = true
  }
}

provider "scaleway" {
  region     = "fr-par"
  zone       = "fr-par-1"
  project_id = var.project_id
}

provider "ovh" {
  endpoint = "ovh-eu"
}
