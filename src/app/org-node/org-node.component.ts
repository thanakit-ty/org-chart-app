import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { OrgNode } from '../org-node.model';

export interface DeleteEvent {
  node: OrgNode;
  parent: OrgNode | null;
}

@Component({
  selector: 'app-org-node',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  templateUrl: './org-node.component.html',
  styleUrls: ['./org-node.component.scss']
})
export class OrgNodeComponent {
  @Input() node!: OrgNode;
  @Input() parentNode: OrgNode | null = null;

  @Output() requestDelete = new EventEmitter<DeleteEvent>();

  drop(event: CdkDragDrop<OrgNode[]>) {
    if (event.previousContainer === event.container) {
       moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
       transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
       const movedItem = event.container.data[event.currentIndex];
       movedItem.level = this.node.level + 1;
    }
  }

  onDelete() {
    this.requestDelete.emit({
      node: this.node,
      parent: this.parentNode
    });
  }

  onChildRequestDelete(event: DeleteEvent) {
    this.requestDelete.emit(event);
  }
}