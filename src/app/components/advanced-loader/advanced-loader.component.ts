import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-advanced-loader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './advanced-loader.component.html',
  styleUrls: ['./advanced-loader.component.scss']
})
export class AdvancedLoaderComponent {
  @Input() type: 'spinner' | 'dots' | 'pulse' | 'wave' | 'bounce' = 'spinner';
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() color: string = '#ff6b35';
  @Input() text: string = 'Loading...';
}


