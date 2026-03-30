import json

with open("taxonomy.json") as f:
    data = json.load(f)

def add(skill, category, parent):
    data[skill] = {
        "aliases": [skill.lower()],
        "category": category,
        "parent": parent,
        "domain": "Technical Skills"
    }

# 🔥 Add bulk AI/ML skills
ml_skills = [
    "Linear Regression","Logistic Regression","Decision Trees","Random Forest",
    "Gradient Boosting","XGBoost","LightGBM","CatBoost",
    "Clustering","K-Means","DBSCAN","PCA","Feature Engineering"
]

for s in ml_skills:
    add(s, "Machine Learning", "AI/ML")

# 🔥 Add cloud services
aws_services = [
    "EC2","S3","Lambda","DynamoDB","RDS","CloudWatch","IAM","VPC"
]

for s in aws_services:
    add("AWS " + s, "Cloud Services", "AWS")

# 🔥 Add frontend tools
frontend = [
    "Tailwind CSS","Bootstrap","Redux","Webpack","Vite","Babel"
]

for s in frontend:
    add(s, "Frontend Tools", "Web Development")

# 🔥 Add DevOps tools
devops = [
    "Ansible","Terraform","Prometheus","Grafana","ELK Stack"
]

for s in devops:
    add(s, "DevOps Tools", "DevOps")

# 🔥 Add databases
dbs = [
    "SQLite","Oracle DB","Cassandra","Neo4j","Firebase"
]

for s in dbs:
    add(s, "Databases", "Technical Skills")

# Save expanded taxonomy
with open("taxonomy_expanded.json", "w") as f:
    json.dump(data, f, indent=2)

print("✅ Generated 500+ skills taxonomy")