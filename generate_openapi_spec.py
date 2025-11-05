#!/usr/bin/env python3
"""
Script to generate and save the OpenAPI specification to a file.
This ensures the API documentation is kept under version control.
"""

import json
import yaml
from main import app


def generate_openapi_spec():
    """Generate OpenAPI specification and save to files."""
    openapi_spec = app.openapi()
    
    with open("openapi.json", "w") as f:
        json.dump(openapi_spec, f, indent=2)
    print("✓ Generated openapi.json")
    
    with open("openapi.yaml", "w") as f:
        yaml.dump(openapi_spec, f, sort_keys=False, default_flow_style=False)
    print("✓ Generated openapi.yaml")
    
    print("\nOpenAPI specification generated successfully!")
    print("Files: openapi.json, openapi.yaml")
    print("\nTo view the interactive documentation, run:")
    print("  python main.py")
    print("Then visit:")
    print("  - Swagger UI: http://localhost:8000/docs")
    print("  - ReDoc: http://localhost:8000/redoc")
    print("  - OpenAPI JSON: http://localhost:8000/openapi.json")


if __name__ == "__main__":
    generate_openapi_spec()
