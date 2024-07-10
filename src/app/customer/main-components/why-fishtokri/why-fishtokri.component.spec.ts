import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhyFishtokriComponent } from './why-fishtokri.component';

describe('WhyFishtokriComponent', () => {
  let component: WhyFishtokriComponent;
  let fixture: ComponentFixture<WhyFishtokriComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [WhyFishtokriComponent]
    });
    fixture = TestBed.createComponent(WhyFishtokriComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
