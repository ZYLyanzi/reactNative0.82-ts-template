import { makeAutoObservable } from 'mobx';

export class AppStore {
  isLoading = false;
  theme: 'light' | 'dark' = 'light';
  language = 'zh-CN';

  constructor() {
    makeAutoObservable(this);
  }

  setLoading(loading: boolean) {
    this.isLoading = loading;
  }

  setTheme(theme: 'light' | 'dark') {
    this.theme = theme;
  }

  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
  }

  setLanguage(language: string) {
    this.language = language;
  }

  get isDarkTheme() {
    return this.theme === 'dark';
  }
}