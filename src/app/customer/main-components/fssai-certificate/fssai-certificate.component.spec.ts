import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FssaiCertificateComponent } from './fssai-certificate.component';

describe('FssaiCertificateComponent', () => {
  let component: FssaiCertificateComponent;
  let fixture: ComponentFixture<FssaiCertificateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FssaiCertificateComponent]
    });
    fixture = TestBed.createComponent(FssaiCertificateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
