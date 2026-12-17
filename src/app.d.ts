declare global {
  namespace App {
    interface Locals {
      user: { id: string; email: string; sessionCreatedAt: Date } | null;
    }
  }
}

export {};
