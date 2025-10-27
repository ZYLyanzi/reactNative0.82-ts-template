<template>
  <div class="user">
    <Header title="登录" :onBack="onBack" />
    <div class="main login-main">
      <div class="logo">
        <i class="iconfont icon-logofujfu"></i>
        <!-- <i class="iconfont icon-logo"></i> -->
        <img src="../../assets/images/account/fubaodai@2x.png" class="icon-logo" />
      </div>
      <div class="type">
        <span :class="{ typeHigh: typeCode }" @click="clearPassword()"
          >验证码登录/注册</span
        >
        <!-- 取消密码登录,隐藏密码相关 -->
        <!-- <div v-if="isSystem">
          |
          <span :class="{typeHigh: typePass}" @click="clearCode();">账号密码登录</span>
        </div>-->
      </div>
      <InputItem
        type="tel"
        pattern="[0-9]*"
        :placeholder="needRealMobile ? realText : '请输入手机号'"
        name="mobile"
        icon="mobile2"
        maxlength="11"
        clear
        trim
        emitParent
        :defaultValue="mobile"
        :focusIpt="focusIpt"
        @onChange="onMobileChange"
        @submitAction="onSubmitAction"
      />
      <InputItem
        v-if="typePass"
        type="password"
        placeholder="8~16位密码，包括大小写字母和数字"
        name="pwd"
        icon="pwd"
        maxlength="16"
        clear
        emitParent
        :defaultValue="password"
        :focusIpt="focusIpt"
        @submitAction="onSubmitAction"
        @onChange="onPasswordChange"
        ref="clearPass"
      />
      <InputItem
        v-if="typeCode"
        type="number"
        pattern="[0-9]*"
        placeholder="请输入验证码"
        name="authcode"
        icon="authCode2"
        maxlength="6"
        emitParent
        :defaultValue="code"
        :focusIpt="focusIpt"
        @onChange="onCodeChange"
        @submitAction="onSubmitAction"
        ref="clearCode"
      >
        <AuthCode
          slot="button"
          :mobile="mobile"
          :authCodeType="isNewUser ? 10 : 50"
          :onAuthCodeClick="onAuthCodeClick"
          emitTrace
          ref="authChild"
          @success="hasSend = true"
          @submitAction="onSubmitAction"
          @showImgCode="isShowImgCode = true"
        />
      </InputItem>
      <!-- <InputItem
        type="text"
        placeholder="请输入验证码"
        icon="authCode"
        name="imgCode"
        maxlength="4"
        :focusIpt="focusIpt"
        @onChange="onImgCodeChange"
      >
        <div slot="button" class="imgCode">
          <img @click="changeImageCode" :src="$config.backendBaseUrl + '/fbd/app/user/validationCode/' + imageCode" />
        </div>
      </InputItem>-->
    </div>
    <div class="agree-box" v-if="isNewUser">
      <div class="check-box">
        <van-checkbox v-model="agree" icon-size="16px"  @click="toggleAgree"></van-checkbox>
      </div>
      <div>
        我已仔细阅读并同意
        <a @click.stop="goProtocol('注册与服务协议')">《注册与服务协议》</a>
        <a @click.stop="goProtocol('隐私政策')">、《隐私政策》</a>
      </div>
    </div>
<!--    <NewAgree :agree="agree" v-if="isNewUser" newStyle='font-size: 14px; margin:10px 16px; ' @toggleAgree="toggleAgree" />-->

    <div class="btn" @click="login" :style="{opacity: code && code.length === 6 ? 1 : 0.5}">登录</div>
    <span class="mobile-change" @click="changeMobile">原注册手机号已停用</span>
    <!-- <div class="link">
      <a @click="goRegister">新用户注册</a>
      <router-link to="/find?status=1">忘记密码</router-link>
    </div> -->
    <div class="bottom-box">
      <div class="night-time-tip" v-if="voiceMode">{{ voicePrompts }}</div>
      <div class="copyRight">让信用带来高价值生活</div>
    </div>

    <!-- <div class="copyRight">富士康集团旗下金融平台 ©Fujfu.com</div> -->
    <ImgCodeAuth
      v-if="isShowImgCode"
      :bizType="10"
      :mobile="mobile"
      @closePop="isShowImgCode = false"
      @imgSuccess="imgSuccess"
    />
    <CouponPopup
      v-if="showCouponPopup"
      :couponList="CouponPopupList"
      :type="CouponPopupType"
      :mobile="mobile"
      :isNewUser="isNewUser"
      @closeCouponPopup="hideCouponPopup"
      :isApplyFast="true"
    />
    <van-dialog v-model="showPop" :title="protocolName" class="fbd-vant-popup"  :showConfirmButton="false" round>
      <div class="pop-main-box">
        <div class="popup-top">
          <div class="close-icon">
            <i class="iconfont icon-close" @click="closeDialog"></i>
          </div>
        </div>
        <div class="popup-content"  v-if="protocolName === '注册与服务协议'">
          <Registeragreement></Registeragreement>
        </div>
        <div class="popup-content"  v-if="protocolName === '隐私政策'">
          <SecretStrategy></SecretStrategy>
        </div>
      </div>
    </van-dialog>
  </div>
</template>

<script>
/* eslint-disable no-nested-ternary*/
import md5 from 'blueimp-md5';
import { mapActions } from 'vuex';
import Header from '../../components/common/Header';
import InputItem from '../../components/user/InputItem';
import { validateTel, validatePwd, validateAuthcode } from '../../lib/validate';
import { isAndroid, isIOS, isWeixin } from '../../lib/env';
import AuthCode from '../../components/common/AuthCode';
import jumpUrl from '../../lib/jumpUrl';
import ImgCodeAuth from '../../components/popup/ImgCodeAuth';
import CouponPopup from '../../components/coupon/CouponPopup';
import Registeragreement from '../protocol/Registeragreement';
import SecretStrategy from '../protocol/SecretStrategy';
import clearPopValue from "../../lib/homePop";
// import NewAgree from '../../components/apply/NewAgree';

export default {
  name: 'Login',
  inject: ['reload'],
  data() {
    return {
      mobile: '',
      password: '',
      code: '',
      focusIpt: '',
      imageCode: '',
      typePass: false,
      typeCode: true,
      userId: '',
      resource: '',
      resouceLink: '',
      isSystem: false,
      isShowImgCode: false,
      registerChannel: '',
      agree: false,
      isNewUser: false,
      needRealMobile: false,
      realText: '',
      showCouponPopup: false, // 是否展示优惠券弹窗
      CouponPopupList: [], // 优惠券弹窗列表
      CouponPopupType: 1, // 优惠券弹窗类型
      isClickAuthCode: false, //是否点击获取验证码
      showPop: false, //是否显示协议弹窗
      protocolName: '注册与服务协议', //协议名称
      voicePrompts: '',
      voiceMode: false,
    };
  },
  components: {
    Header,
    InputItem,
    AuthCode,
    ImgCodeAuth,
    CouponPopup,
    Registeragreement,
    SecretStrategy,
    // NewAgree,
  },
  created() {
    this.resource = this.$getUrlParam('resource');
    // 记录上一次登录号码
    if (localStorage.getItem('mobile')) {
      this.mobile = localStorage.getItem('mobile');
    } else {
      this.mobile = '';
    }

    if (this.$getUrlParam('channelCode')) {
      window.localStorage.setItem(
        'channelCode',
        this.$getUrlParam('channelCode'),
      );
    }
    this.resouceLink = this.$getUrlParam('resouceLink');
    this.userId = this.$route.query.userId;
    this.registerChannel =
      this.$getUrlParam('channelCode') ||
      window.localStorage.getItem('channelCode') ||
      'login';
    if (
      this.registerChannel === 'undefined' ||
      this.registerChannel === 'null' ||
      this.registerChannel === 'fbd'
    ) {
      this.registerChannel = 'login';
    }
    if (this.$lastPage.name === 'Registeragreement' || this.$lastPage.name === 'SecretStrategy') {
      const data = sessionStorage.getItem('registerData');
      if (data) {
        const dataObj = JSON.parse(data);
        this.mobile = dataObj.mobile;
        this.code = dataObj.code;
        this.password = dataObj.password;
        this.agree = dataObj.agree;
        this.hasSend = dataObj.hasSend;
        this.traceData = dataObj.traceData;
      }
    } else {
      sessionStorage.removeItem('registerData');
    }
    this.traceData = [
      {
        page: this.$route.name,
        action: 'onload',
        event: '',
        time: Date.parse(new Date()),
      },
    ];
    this.getConfig();
    // this.getConfigInput();
    //this.getImageCode();
  },

  mounted() {
  },

  methods: {
    ...mapActions({
      setUser: 'setUser',
    }),
    changeMobile() {
      this.$http.postTrace({
        action: 'click',
        event: 'click_helpCenter',
      });
      this.$router.push('/help/answer?id=4ec41cda7dfb49f6a1edeecae87e335c');
    },
    imgSuccess() {
      this.isShowImgCode = false;
      this.$refs.authChild.getAuthCode('imgOk');
    },
    getConfig() {
      const path = '/fbd/app/user/loginPrompts';
      this.$http.get(path).then((res) => {
        if (res.code === 0) {
          const data = res.data;
          this.realText = data.loginPrompts;
          this.needRealMobile = true;
          this.voicePrompts = data.voicePrompts;
          this.voiceMode = data.voiceMode;
        }
      });
    },
    // getConfigInput() {
    //   const path = '/fbd/app/common/sysConfig/loginPrompts';
    //   this.$http.get(path).then((res) => {
    //     if (res.code === 0) {
    //       this.realText = res.data;
    //       this.needRealMobile = true;
    //     } else {
    //       //
    //     }
    //   });
    // },
    // getImageCode() {
    //   this.imageCode = '';
    //   for (let i = 0; i < 32; i += 1) {
    //     this.imageCode += Math.floor(Math.random() * 10);
    //   }
    // },
    // changeImageCode() {
    //   this.getImageCode();
    // },
    onAuthCodeClick() {
      this.isClickAuthCode = true; //登陆注册页面点击后才能提交，打点
      return new Promise((resolve, reject) => {
        // debugger
        //let boolean = false;
        if (!validateTel(this.mobile)) {
          this.$bus.$emit('showPopup', {
            name: 'tip',
            data: '请输入正确的手机号码！',
          });
          this.focusIpt = 'mobile';
          resolve(false);
          return;
        }
        const path = `/fbd/app/user/checkMobileExist/${this.mobile}`;
        this.$http.get(path).then((res) => {
          if (res.code === 0) {
            this.isNewUser = true;
            resolve(true);
          } else {
            this.isNewUser = false;
            resolve(true);
          }
        });
      });
    },
    onBack() {
      if (this.$route.query.tokenInvalid) {
        this.$router.replace('/');
      } else if (this.resource === 'storeH5') {
        jumpUrl(`${decodeURIComponent(this.resouceLink)}`, true);
      } else {
        this.$goBack();
      }
    },
    onSubmitAction(data) {
      this.traceData.push(data);
    },
    onMobileChange(val) {
      this.mobile = val;
    },
    onPasswordChange(val) {
      this.password = val;
    },
    onCodeChange(val) {
      this.code = val;
    },
    clearPassword() {
      this.typeCode = true;
      this.typePass = false;
      // this.$refs.clearPass.clearVal();
    },
    clearCode() {
      this.typePass = true;
      this.typeCode = false;
      this.$refs.clearCode.clearVal();
    },
    // onImgCodeChange(val) {
    //   this.code = val;
    // },
    login() {
      // this.onSubmitAction({
      //   page: this.$route.name,
      //   action: 'click',
      //   event: 'button_login',
      //   time: Date.parse(new Date()),
      // });
      this.$http.postTrace({
        action: 'click',
        event: 'click_login',
      });
      if (!validateTel(this.mobile)) {
        this.$bus.$emit('showPopup', {
          name: 'tip',
          data: '请输入正确的手机号码！',
        });
        this.focusIpt = 'mobile';
        //this.getImageCode();
        return;
      }
      if (!this.isClickAuthCode) {
        this.$bus.$emit('showPopup', {
          name: 'tip',
          data: '请先获取验证码！',
        });
        return;
      }
      if (this.typePass && !validatePwd(this.password)) {
        this.$bus.$emit('showPopup', {
          name: 'tip',
          data: '密码格式不正确！',
        });
        this.focusIpt = 'password';
        //this.getImageCode();
        return;
      }
      if (this.typeCode && !validateAuthcode(this.code)) {
        this.$bus.$emit('showPopup', {
          name: 'tip',
          data: '请输入正确的验证码！',
        });
        this.focusIpt = 'authcode';
        //this.focusIpt = 'imgCode';
        //this.getImageCode();
        return;
      }
      if (this.isNewUser && !this.agree) {
        this.$bus.$emit('showPopup', {
          name: 'tip',
          data: '请勾选阅读并同意协议',
        });
        return;
      }
      // this.loginConfirm();
      this.fetchLogin();
    },
    loginConfirm() {
      if (isIOS) {
        const path = `/fbd/shop/checkMigrateUserExistByMobile/${this.mobile}`;
        this.$http.get(path).then((res) => {
          if (res.code === 0) {
            this.$bus.$emit('showPopup', {
              name: 'dialog',
              data: {
                title: ' ',
                content:
                  '为了您更好的使用还款功能，我们将对您的数据迁移至Foxconn富金富服务号，迁移成功后，您当前的iOS版富宝袋将无法使用，可前往服务号或者下载安卓版富宝袋，请确认。',
                button: [
                  {
                    text: '取消',
                    onClick: () => {
                      this.$bus.$emit('hidePopup');
                    },
                  },
                  {
                    text: '确认',
                    onClick: () => {
                      this.fetchLogin();
                    },
                  },
                ],
              },
            });
          } else {
            this.fetchLogin();
          }
        });
      } else {
        this.fetchLogin();
      }
    },
    // // 原登录逻辑
    // fetchLogin() {
    //   this.$bus.$emit('showPopup', {
    //     name: 'loading',
    //     data: '登录中，请稍后……',
    //   });
    //   const path = this.typePass ? '/fbd/app/user/login' : '/fbd/app/user/smsLogin';
    //   const postData1 = {
    //     mobile: this.mobile,
    //     password: md5(this.password),
    //     systemType: isAndroid ? 'android' : (isIOS ? 'ios' : 'pc'),
    //     phoneType: 'H5',
    //     inviterId: this.userId,
    //     // validationCode: this.code,
    //     // requestId: this.imageCode,
    //   };
    //   const postData2 = {
    //     mobile: this.mobile,
    //     authCode: this.code,
    //     systemType: isAndroid ? 'android' : (isIOS ? 'ios' : 'pc'),
    //     phoneType: 'H5',
    //     inviterId: this.userId,
    //     // validationCode: this.code,
    //     // requestId: this.imageCode,
    //   };
    //   // this.$http.postTrace(this.traceData);
    //   const postData = this.typePass ? postData1 : postData2;
    //   this.$http.post(path, postData).then((res) => {
    //     if (res.code === 0) {
    //       this.$bus.$emit('showPopup', {
    //         name: 'tip',
    //         data: '登录成功！',
    //       });
    //       this.setUser({
    //         ...res.data,
    //         mobile: this.mobile,
    //       });
    //       window.localStorage.setItem('mobile', this.mobile);
    //       window.localStorage.setItem('userId', res.data.userId);
    //       window.localStorage.setItem('token', res.data.token);
    //       if (this.$route.query.canGoBack) {
    //         this.$router.replace('/');
    //       } else if (this.resouce === 'stroeH5') {
    //         if (JSON.parse(window.localStorage.getItem('user'))) {
    //           jumpUrl(`${decodeURIComponent(this.resouceLink)}`, true);
    //         }
    //       } else {
    //         this.$goBack();
    //       }
    //     } else {
    //       this.$requestStatus(res);
    //       //this.getImageCode();
    //     }
    //   });
    // },

    // 原登录逻辑,新增登录后获取活体检测渠道
    async fetchLogin() {
      this.$bus.$emit('showPopup', {
        name: 'loading',
        data: '登录中，请稍后……',
      });
      const path = this.typePass
        ? '/fbd/app/user/login'
        : '/fbd/app/user/registerAndLogin';
      const postData1 = {
        mobile: this.mobile,
        password: md5(this.password),
        systemType: isAndroid ? 'android' : isIOS ? 'ios' : 'pc',
        phoneType: 'H5',
        inviterId: this.userId,
        // validationCode: this.code,
        // requestId: this.imageCode,
      };
      const postData2 = {
        mobile: this.mobile,
        authCode: this.code,
        systemType: isAndroid ? 'android' : isIOS ? 'ios' : 'pc',
        phoneType: 'H5',
        inviterId: this.$getUrlParam('inviterId') || this.userId,
        registerChannel: this.registerChannel,
        gps:
          window.localStorage.getItem('latitude') === null ||
          window.localStorage.getItem('longitude') === null
            ? ''
            : `${window.localStorage.getItem(
              'latitude',
            )},${window.localStorage.getItem('longitude')}`,
        // validationCode: this.code,
        // requestId: this.imageCode,
      };
      // this.$http.postTrace(this.traceData);
      const postData = this.typePass ? postData1 : postData2;

      const loginResult = await this.$http.post(path, postData);
      if (loginResult) {
        const res = loginResult;
        if (res.code === 0) {
          clearPopValue();
          // this.$bus.$emit('showPopup', {
          //   name: 'tip',
          //   data: '登录成功！',
          // });
          this.$bus.$emit('hidePopup');
          if (res.data.welcomeBackHint === 1) {
            this.$bus.$emit('showPopup', {
              name: 'tip',
              data: '您已注册，欢迎回来',
            });
          }
          this.setUser({
            ...res.data,
            mobile: this.mobile,
          });
          window.localStorage.setItem("bindBank", res.data.bindBank);
          window.localStorage.setItem("mobile", this.mobile);
          window.localStorage.setItem("realname", res.data.realname);
          window.localStorage.setItem("userId", res.data.userId);
          window.localStorage.setItem("token", res.data.token);
          window.localStorage.setItem("showOverduePopup", "true");

          this.reload();

          // this.$http.postTrace({
          //   action: 'click',
          //   event: this.isNewUser ? 'register_success' : 'login_success',
          // });

          if (this.isNewUser) {
            this.hideCouponPopup();
            return;
          }

          this.redirect(res.data.token, res.data.userId);
        } else {
          this.$requestStatus(res);
          //this.getImageCode();
        }
      }
    },

    redirect(token, userId) {
      if (this.$route.query.isSplitCash === 'true') {
        this.$router.replace('/splitCash');
      } else if (this.$route.query.canGoBack) {
        this.$router.replace('/');
      } else if (this.resource === 'storeH5') {
        jumpUrl(`${decodeURIComponent(this.resouceLink)}`, true, token, userId);
      } else if (this.$route.query.freeze) {
        this.$router.replace('/freeze/freezeHome');
      } else if (this.$route.query.redirectUrl) {
        const redirectUrl = decodeURIComponent(this.$route.query.redirectUrl);
        this.$router.replace(redirectUrl);
      } else {
        this.$goBack();
      }
    },
    goRegister() {
      this.$router.push({
        name: 'Register',
        params: {
          fromLogin: true,
        },
      });
    },
    toggleAgree() {
      this.$http.postTrace({
        action: 'click',
        event: 'click_agree',
      });
    },
    goProtocol(protocolName) {
      this.showPop = true;
      this.protocolName = protocolName;
      this.$http.postTrace({
        action: 'click',
        event: 'click_protocol',
      });
      const dataObj = {
        mobile: this.mobile,
        code: this.code,
        password: this.password,
        agree: this.agree,
        hasSend: this.hasSend,
        traceData: this.traceData,
      };
      sessionStorage.setItem('registerData', JSON.stringify(dataObj));
      // this.$router.push('/protocol/registeragreement');
    },
    closeDialog() {
      this.showPop = false;
      this.$http.postTrace({
        action: 'click',
        event: 'click_popClose',
      });
    },
    // 隐藏优惠券弹窗
    hideCouponPopup() {
      this.showCouponPopup = false;
      this.redirect();
      // if (this.$route.params.fromLogin) {
      //   this.$goBack();
      // } else {
      //   this.$router.replace({
      //     name: 'Login',
      //     params: {
      //       mobile: this.mobile,
      //     },
      //   });
      // }
    },
  },
};
</script>

<style lang="less" scoped>
@import "../../assets/less/user/user.less";
</style>
