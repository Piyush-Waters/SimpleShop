import { Pipe, PipeTransform } from '@angular/core';

// Custom Pipe: shortens long text to a given character limit and adds "..."
@Pipe({
  name: 'shorten',
  standalone: false,
})
export class ShortenPipe implements PipeTransform {
  transform(value: string, limit: number = 60): string {
    if (!value) {
      return '';
    }
    if (value.length <= limit) {
      return value;
    }
    return value.substring(0, limit) + '...';
  }
}
