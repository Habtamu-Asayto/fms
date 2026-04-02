export enum PermissionAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  MANAGE = 'manage',
  EXPORT = 'export',
}

export enum PermissionModule {
  USERS = 'users',
  ROLES = 'roles',
  PERMISSIONS = 'permissions',
  AUDIT = 'audit',
  GEOGRAPHY = 'geography',
  MASTER_DATA = 'master-data',
}

export const buildPermission = (
  module: PermissionModule | string,
  action: PermissionAction | string,
): string => `${module}:${action}`;
