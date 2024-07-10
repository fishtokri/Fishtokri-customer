import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FishJourneyComponent } from './fish-journey.component';

describe('FishJourneyComponent', () => {
  let component: FishJourneyComponent;
  let fixture: ComponentFixture<FishJourneyComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FishJourneyComponent]
    });
    fixture = TestBed.createComponent(FishJourneyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
