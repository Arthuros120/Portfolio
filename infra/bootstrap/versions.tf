terraform {
  required_version = ">= 1.10"
  required_providers {
    scaleway = { source = "scaleway/scaleway", version = "~> 2.95" }
  }
}

provider "scaleway" {
  region     = "fr-par"
  project_id = var.project_id
}
