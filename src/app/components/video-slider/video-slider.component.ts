import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnail: string;
  duration: string;
  category: string;
  productId?: string;
  isLive?: boolean;
  views?: number;
  likes?: number;
}

@Component({
  selector: 'app-video-slider',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './video-slider.component.html',
  styleUrls: ['./video-slider.component.scss']
})
export class VideoSliderComponent implements OnInit, OnDestroy {
  @Input() videos: VideoItem[] = [];
  @Input() title: string = 'Featured Videos';
  @Input() showControls: boolean = true;
  @Input() autoplay: boolean = true;
  @Input() loop: boolean = true;

  currentIndex = 0;
  isPlaying = false;
  currentVideo: VideoItem | null = null;
  private autoplayInterval: any;
  private videoElement: HTMLVideoElement | null = null;

  constructor(private router: Router) {}

  ngOnInit() {
    if (this.videos.length > 0) {
      this.currentVideo = this.videos[0];
      if (this.autoplay) {
        this.startAutoplay();
      }
    }
  }

  ngOnDestroy() {
    this.stopAutoplay();
  }

  playVideo(video: VideoItem) {
    this.currentVideo = video;
    this.isPlaying = true;
    this.stopAutoplay();
    
    // Simulate video play
    setTimeout(() => {
      if (this.videoElement) {
        this.videoElement.play();
      }
    }, 100);
  }

  pauseVideo() {
    this.isPlaying = false;
    if (this.videoElement) {
      this.videoElement.pause();
    }
  }

  nextVideo() {
    this.currentIndex = (this.currentIndex + 1) % this.videos.length;
    this.currentVideo = this.videos[this.currentIndex];
    this.playVideo(this.currentVideo);
  }

  previousVideo() {
    this.currentIndex = this.currentIndex === 0 ? this.videos.length - 1 : this.currentIndex - 1;
    this.currentVideo = this.videos[this.currentIndex];
    this.playVideo(this.currentVideo);
  }

  goToVideo(index: number) {
    this.currentIndex = index;
    this.currentVideo = this.videos[index];
    this.playVideo(this.currentVideo);
  }

  onVideoLoaded(event: any) {
    this.videoElement = event.target;
  }

  onVideoEnded() {
    if (this.loop) {
      this.nextVideo();
    } else {
      this.isPlaying = false;
    }
  }

  viewProduct(productId: string) {
    this.router.navigate(['/product', productId]);
  }

  private startAutoplay() {
    this.autoplayInterval = setInterval(() => {
      if (!this.isPlaying) {
        this.nextVideo();
      }
    }, 5000);
  }

  private stopAutoplay() {
    if (this.autoplayInterval) {
      clearInterval(this.autoplayInterval);
      this.autoplayInterval = null;
    }
  }

  formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }
}


