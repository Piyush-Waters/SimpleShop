import { Directive, ElementRef, HostListener, Input } from '@angular/core';

// Custom Attribute Directive: highlights an element when the user hovers over it.
@Directive({
  selector: '[appHighlight]',
  standalone: false,
})
export class HighlightDirective {
  @Input() appHighlight = '#eef6ff';

  constructor(private el: ElementRef) {}

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.el.nativeElement.style.backgroundColor = this.appHighlight || '#eef6ff';
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.el.nativeElement.style.backgroundColor = '';
  }
}
