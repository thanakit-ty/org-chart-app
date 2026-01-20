export interface OrgNode {
  name: string;
  level: number;
  children: OrgNode[];
  permissions?: any;
}