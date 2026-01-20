import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';
import { OrgNodeComponent, DeleteEvent } from './org-node/org-node.component';
import { OrgNode } from './org-node.model';

// Import Modals
import { PositionModalComponent } from './position-modal/position-modal.component';
import { ParentSelectionModalComponent } from './parent-selection-modal/parent-selection-modal.component';
import { ErrorModalComponent } from './error-modal/error-modal.component';
import { DeleteModalComponent } from './delete-modal/delete-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    DragDropModule, 
    OrgNodeComponent, 
    PositionModalComponent,
    ParentSelectionModalComponent,
    ErrorModalComponent,
    DeleteModalComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  // --- Data ---
  positions = ['A01', 'A2', 'BA', 'Test', 'Programmer', 'IT Support', 'Manager'];
  levels: number[] = [1, 2, 3, 4, 5]; 

  rootNodes: OrgNode[] = [
    {
      name: 'Programmer',
      level: 1,
      children: [
        {
          name: 'IT Support',
          level: 2,
          children: [
             { name: 'IT 02', level: 3, children: [] },
             { name: 'Finance', level: 3, children: [] }
          ]
        }
      ]
    }
  ];

  // --- Modal States ---
  showPositionModal = false;
  showParentModal = false;
  showErrorModal = false;
  showDeleteModal = false;
  
  errorMessage = '';

  // --- Temp Data สำหรับ Logic ---
  pendingDropName: string = '';
  pendingDropLevel: number = 0;
  candidateParents: OrgNode[] = [];

  // Data สำหรับการลบ
  nodeToDelete: OrgNode | null = null;
  parentOfNodeToDelete: OrgNode | null = null;
  deleteSubItemCount = 0;

  // ==========================================================
  // Logic: Drag & Drop Validation
  // ==========================================================
  
  onDropToLevel(event: CdkDragDrop<any[]>, targetLevel: number) {
    const draggedName = event.item.data.name; 
    
    // CASE 1: วางที่ Level 1 (สร้าง Root ใหม่)
    if (targetLevel === 1) {
      this.addNewNode(draggedName, 1, null, null);
      return;
    }

    // CASE 2: วางที่ Level > 1 (ต้องหา Parent ใน Level ก่อนหน้า)
    const previousLevel = targetLevel - 1;
    const potentialParents = this.getNodesAtLevel(previousLevel);

    if (potentialParents.length === 0) {
      // Error: ไม่มี Parent ให้เกาะ
      this.triggerError(`Cannot place at Level ${targetLevel} because there is no parent in Level ${previousLevel}.`);
      return;
    }

    // Success: มี Parent -> เปิด Modal ให้เลือก
    this.pendingDropName = draggedName;
    this.pendingDropLevel = targetLevel;
    this.candidateParents = potentialParents;
    this.showParentModal = true;
  }

  // ==========================================================
  // Logic: Modals Actions
  // ==========================================================

  // 1. Position Modal
  openPositionModal() { this.showPositionModal = true; }
  onPositionCreated(data: any) {
    this.positions.push(data.name);
    this.showPositionModal = false;
  }

  // 2. Parent Selection Modal
  onParentSelected(result: { parentId: OrgNode | null, permissions: any }) {
    if (result.parentId) {
      this.addNewNode(this.pendingDropName, this.pendingDropLevel, result.parentId, result.permissions);
    }
    this.showParentModal = false;
  }

  // 3. Error Modal
  triggerError(msg: string) {
    this.errorMessage = msg;
    this.showErrorModal = true;
  }

  // ==========================================================
  // Logic: Delete & Restore Actions
  // ==========================================================

  // รับ Event ขอลบจาก OrgNode
  onRequestDelete(event: DeleteEvent) {
    this.nodeToDelete = event.node;
    this.parentOfNodeToDelete = event.parent;
    this.deleteSubItemCount = this.countDescendants(event.node);
    this.showDeleteModal = true;
  }

  // ยืนยันการลบ
  onConfirmDelete() {
    if (!this.nodeToDelete) return;

    // A. เอา items ทั้งหมด (ตัวเอง+ลูก) กลับไปใส่ List
    this.moveNodeAndChildrenToPositions(this.nodeToDelete);

    // B. ลบออกจาก Tree
    if (this.parentOfNodeToDelete) {
      const index = this.parentOfNodeToDelete.children.indexOf(this.nodeToDelete);
      if (index > -1) this.parentOfNodeToDelete.children.splice(index, 1);
    } else {
      const index = this.rootNodes.indexOf(this.nodeToDelete);
      if (index > -1) this.rootNodes.splice(index, 1);
    }

    // Reset
    this.showDeleteModal = false;
    this.nodeToDelete = null;
    this.parentOfNodeToDelete = null;
  }

  // ==========================================================
  // Helper Functions
  // ==========================================================

  addNewNode(name: string, level: number, parent: OrgNode | null, permissions: any) {
    const newNode: OrgNode = {
      name: name,
      level: level,
      children: [],
      permissions: permissions
    };

    if (level === 1) {
      this.rootNodes.push(newNode);
    } else if (parent) {
      parent.children.push(newNode);
    }
  }

  getNodesAtLevel(targetLevel: number): OrgNode[] {
    const results: OrgNode[] = [];
    const traverse = (nodes: OrgNode[]) => {
      for (const node of nodes) {
        if (node.level === targetLevel) results.push(node);
        if (node.children.length > 0) traverse(node.children);
      }
    };
    traverse(this.rootNodes);
    return results;
  }

  hasNodeAtLevel(targetLevel: number): boolean {
    return this.getNodesAtLevel(targetLevel).length > 0;
  }

  addLevel() {
    const nextLevel = (this.levels.length > 0 ? Math.max(...this.levels) : 0) + 1;
    this.levels.push(nextLevel);
  }

  removeLevel(level: number) {
    this.levels = this.levels.filter(l => l !== level);
  }

  countDescendants(node: OrgNode): number {
    let count = 0;
    if (node.children) {
      count += node.children.length;
      for (const child of node.children) count += this.countDescendants(child);
    }
    return count;
  }

  moveNodeAndChildrenToPositions(node: OrgNode) {
    this.positions.push(node.name);
    if (node.children) {
      for (const child of node.children) this.moveNodeAndChildrenToPositions(child);
    }
  }
}