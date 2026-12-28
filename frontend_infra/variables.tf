variable "environment" { type = string }
#variable "ec2_key_name" { type = string }
#variable "ec2_instance_type" { type = string }
variable "subdomain_name" { type = string }
#variable "ami_id" { type = string } # should update this ~ quarterly to get bug fixes, security patches, etc.

variable "app_subdomain_extension" {
  default = "arboreta-in-the-parks"
  type    = string

}
variable "project_name" {
  default = "arboreta-in-the-parks-frontend"
  type    = string
}

variable "region" {
  default = "us-east-2"
  type    = string
}

variable "domain_name" {
  default = "rooteddata.org"
  type    = string
}

variable "github_user_name" {
  default = "artinthetrees"
  type    = string
}




