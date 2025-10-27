import { UserStore } from './UserStore';
import { AppStore } from './AppStore';

export class RootStore {
  userStore: UserStore;
  appStore: AppStore;

  constructor() {
    this.userStore = new UserStore();
    this.appStore = new AppStore();
  }
}

export const rootStore = new RootStore();
export default rootStore;