"""
Application package for the Centralized Research Paper Knowledge System.

Sub-packages:
- api:       HTTP route definitions (versioned).
- core:      App-wide configuration and cross-cutting concerns (security, etc).
- database:  DB engine/session setup.
- models:    SQLAlchemy ORM models (DB tables).
- schemas:   Pydantic request/response models.
- services:  Business logic layer (kept empty for now, per current stage).
- utils:     Small shared helper functions.
"""
