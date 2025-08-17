import { Directive,ElementRef  } from '@angular/core';
// selector: '[appLazyimg]'
@Directive({
    selector: 'img',
    standalone: false
})
export class LazyimgDirective {

  constructor({ nativeElement }: ElementRef<HTMLImageElement>) {
    const supports = 'loading' in HTMLImageElement.prototype;

    if (supports) {
      nativeElement.setAttribute('loading', 'lazy');
    }
  }

}
