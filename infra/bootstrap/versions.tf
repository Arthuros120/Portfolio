terraform {
  required_version = ">= 1.10"
  required_providers {
    scaleway = { source = "scaleway/scaleway", version = "~> 2.95" }
    ovh      = { source = "ovh/ovh", version = "~> 2.27" }
  }
}

provider "scaleway" {
  region     = "fr-par"
  project_id = var.project_id
}

provider "ovh" {
  endpoint = "ovh-eu"
}
