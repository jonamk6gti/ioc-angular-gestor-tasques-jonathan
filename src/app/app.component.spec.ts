import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { App } from './app.component';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    // HttpClient de proves: així els tests no depenen de tenir json-server engegat.
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Gestor de Tasques IOC');
  });

  it('should render the main navigation with four destinations', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const enllacos = (fixture.nativeElement as HTMLElement).querySelectorAll('nav[aria-label="Navegació principal"] a');
    expect(enllacos.length).toBe(4);
  });
});
