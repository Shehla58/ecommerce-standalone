import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton" [class]="type" [style.width]="width" [style.height]="height">
      <div class="skeleton-shimmer"></div>
    </div>
  `,
  styles: [`
    .skeleton {
      position: relative;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      overflow: hidden;
      animation: pulse 1.5s ease-in-out infinite;
    }

    .skeleton-shimmer {
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.4),
        transparent
      );
      animation: shimmer 1.5s infinite;
    }

    .skeleton.text {
      height: 1rem;
      border-radius: var(--radius-sm);
    }

    .skeleton.title {
      height: 1.5rem;
      border-radius: var(--radius-sm);
    }

    .skeleton.avatar {
      border-radius: 50%;
    }

    .skeleton.card {
      height: 200px;
      border-radius: var(--radius-lg);
    }

    .skeleton.button {
      height: 2.5rem;
      border-radius: var(--radius-lg);
    }

    @keyframes shimmer {
      0% {
        left: -100%;
      }
      100% {
        left: 100%;
      }
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.5;
      }
    }
  `]
})
export class SkeletonComponent {
  @Input() type: 'text' | 'title' | 'avatar' | 'card' | 'button' = 'text';
  @Input() width: string = '100%';
  @Input() height: string = '1rem';
}

