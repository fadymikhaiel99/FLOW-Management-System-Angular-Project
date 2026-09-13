import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * A styled replacement for the native confirm() dialog, matching the look
 * of the app's other modals (add/edit project, add task) instead of an
 * unstyled browser popup that can't be customized or tested reliably.
 */
@Component({
  selector: 'app-confirm-modal',
  imports: [],
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.css',
})
export class ConfirmModal {
  @Input() title = 'Are you sure?';
  @Input() message = 'This action cannot be undone.';
  @Input() confirmLabel = 'Delete';
  @Input() cancelLabel = 'Cancel';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm() {
    this.confirmed.emit();
  }

  onCancel() {
    this.cancelled.emit();
  }
}
