import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'roundUp',
    standalone: false
})
export class RoundUpPipe implements PipeTransform {

  transform(value: number): number {
    return Math.ceil(value);
  }

}
