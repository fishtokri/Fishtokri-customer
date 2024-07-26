import { TestBed } from '@angular/core/testing';

import { InacinactivityService } from './inacinactivity.service';

describe('InacinactivityService', () => {
  let service: InacinactivityService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InacinactivityService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
