from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, default="user") # Can be: "user", "admin", "superadmin"

    # Relationships
    assigned_projects = relationship("Project", back_populates="assignee", foreign_keys="Project.assigned_to")
    created_projects = relationship("Project", back_populates="creator", foreign_keys="Project.created_by")

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    description = Column(Text, nullable=True)
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Relationships
    assignee = relationship("User", back_populates="assigned_projects", foreign_keys=[assigned_to])
    creator = relationship("User", back_populates="created_projects", foreign_keys=[created_by])
