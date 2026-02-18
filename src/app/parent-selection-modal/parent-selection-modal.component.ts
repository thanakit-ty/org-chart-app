import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrgNode } from '../org-node.model';

@Component({
  selector: 'app-parent-selection-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './parent-selection-modal.component.html',
  styleUrls: ['./parent-selection-modal.component.scss']
})
export class ParentSelectionModalComponent {
  @Input() isOpen = false;
  @Input() newPositionName = '';
  @Input() candidateParents: OrgNode[] = []; 
  @Input() targetLevel = 0;

  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<{ parentId: OrgNode | null, permissions: any }>();

  selectedParent: OrgNode | null = null;

  permissions = {
    approveLeave: false,
    viewLeave: true, 
    approveExpense: false,
    viewExpense: true
  };

  selectParent(parent: OrgNode) {
    this.selectedParent = parent;
  }

  onConfirm() {
    if (this.selectedParent) {
      this.confirm.emit({
        parentId: this.selectedParent,
        permissions: this.permissions
      });
      this.onClose();
    } else {
      alert('Please select a parent node.');
    }
  }

  onClose() {
    this.selectedParent = null; 
    this.close.emit();
  }
}