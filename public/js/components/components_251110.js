// v251110
const uiCompo = (function () {
  "use strict";
  /*
    컴포넌트 가이드에서 스크립트가 필요한 컴포넌트를 지원하기 위한 스크립트 파일
  */
  
  // data-breakpoint
  (function () {
    const $targets = $('[data-breakpoint]').not('code [data-breakpoint]');

    if (!$targets.length) return;
    
    function updateBreakpoints() {
      $targets.each((idx, el) => {
        const $self = $(el)
        const breakpoint = $self.data('breakpoint')
        const isBelowBreakpoint = window.innerWidth < breakpoint
        
        $self
          .toggleClass('max_breakpoint', isBelowBreakpoint)
          .toggleClass('min_breakpoint', !isBelowBreakpoint)
      })
    }
    updateBreakpoints()
    $(window).on('resize', updateBreakpoints)
  })();

  class BasicTabManager {
    /**
     * 생성자
     * @param {Object} config - 탭 및 패널 선택자를 위한 설정 객체
     * @param {string} config.tabList - 탭 리스트 선택자
     * @param {string} config.tabContainer - 탭 컨테이너 선택자
     */
    constructor({ tabList = '[role="tablist"]', tabContainer = '.container_tab' }) {
      this.tabList = tabList;
      this.tabContainer = tabContainer;
      this.dataTabs = '[data-tab]'; // 데이터 속성을 가진 탭
      this.tabPanels = '[data-tab-panel]'; // 탭 패널
      this.activeClass = 'active';

      this.init();
    }

    init() {
      const _ = this;
      $(_.tabContainer).each(function(idx, element) {
        _.setTabContainer($(element));
      });
    }

    /**
     * 단일 탭 컨테이너에 이벤트 리스너를 설정
     * @param {jQuery} $container - 탭 컨테이너 jQuery 객체
     */
    setTabContainer($container) {
      const _ = this;
      const $tabList = $container.children(_.tabList);
      if (!$tabList.length) return;

      $tabList.on('click', _.dataTabs, function(e) {
        e.preventDefault();
        const $tab = $(this);
        const targetPanelData = $tab.data('tab');
        const $closestContainer = $tab.closest(_.tabContainer);

        _.updateTabs($closestContainer, $tab);
        _.updatePanels($closestContainer, targetPanelData);
      });
    }

    /**
     * 탭의 aria-selected 상태를 업데이트
     * @param {jQuery} $container - 탭 컨테이너 jQuery 객체
     * @param {jQuery} $selectTab - 현재 선택한 탭 jQuery 객체
     */
    updateTabs($container, $selectTab) {
      $container.children(this.tabList).find(this.dataTabs).attr('aria-selected', 'false');
      $selectTab.attr('aria-selected', 'true');
    }

    /**
     * 패널의 표시 상태를 업데이트
     * @param {jQuery} $container - 탭 컨테이너 jQuery 객체
     * @param {string} targetPanelData - 대상 패널의 data 값
     */
    updatePanels($container, targetPanelData) {
      const $panels = $container.children(this.tabPanels);
      $panels.removeClass(this.activeClass);
      const $targetPanel = $panels.filter(`[data-tab-panel="${targetPanelData}"]`);

      if ($targetPanel.length) {
        $targetPanel.addClass(this.activeClass);
      } else {
        console.warn(`탭 패널을 찾을 수 없습니다: ${targetPanelData}`);
      }
    }
  }
  // 탭 매니저 초기화
  new BasicTabManager({
    tabList: '.d_tab_login',
    tabContainer: '.d_container_tab'
  });
  
  const $document = $(document);

  function updateLabelStyles($group) {
    const $label = $group.find('.d_lab_tit');
    const $input = $group.find('.d_inp_comm');
    
    // Get label dimensions
    const labelWidth = $label.outerWidth();
    const labelHeight = $label.outerHeight();
    
    // Set CSS custom properties
    $group.addClass('active')
    $group.css({
      '--label-width': `${labelWidth}px`,
      '--label-height': `${labelHeight}px`
    });
  }

  $document.on('focus', '.d_group_inplab .d_inp_comm', function() {
    const $input = $(this);
    const $group = $input.closest('.d_group_inplab');
    updateLabelStyles($group);
  });

  $document.on('input', '.d_group_inplab .d_inp_comm', function() {
    const $input = $(this);
    const $group = $input.closest('.d_group_inplab');
    updateLabelStyles($group);
  });

  $document.on('blur', '.d_group_inplab .d_inp_comm', function() {
    const $input = $(this);
    const $group = $input.closest('.d_group_inplab');
    if ($input.val().trim() !== '') {
      updateLabelStyles($group);
    } else {
      $group.removeClass('active')
      $group.css({
        '--label-width': '',
        '--label-height': ''
      });
    }
  });

  $document.ready(function() {
    $('.d_group_inplab').each(function() {
      const $group = $(this);
      const $input = $group.find('.d_inp_comm');
      if ($input.val().trim() !== '') {
        updateLabelStyles($group);
      }
    });
  });


  // 공통 파일 ui - value 및 title 추가 기능
  // 파일 input 초기화
  function resetFileInput($fileInput) {
    if (!$fileInput.length) return; // $fileInput이 없으면 종료
    const $form = $('<form></form>');
    $fileInput.wrap($form).closest('form').get(0).reset();
    $fileInput.unwrap();
  }
  // 파일 항목의 UI와 데이터 초기화
  function resetFileItem($itemFile) {
    const $fileInput = $itemFile.find('.d_inp_file');
    const $fileNameInput = $itemFile.find('.d_inp_name');
    const $fileDelete = $itemFile.find('.d_file_delete');

    resetFileInput($fileInput);
    if ($fileNameInput.length) $fileNameInput.val('');
    if ($fileDelete.length) $fileDelete.hide();
  }
  // 파일 input의 change 이벤트
  $document.on('change', '.d_item_file_group .d_inp_file', function () {
    const $self = $(this)
    const fileName = $self[0].files.length > 0 ? $self[0].files[0].name : '';
    const $itemFile = $self.closest('.d_item_file_group');
    const $fileDelete = $itemFile.find('.d_file_delete'); // 추가한 파일 삭제 버튼
    const $fileNameInput = $itemFile.find('.d_inp_name');

    if ($fileNameInput.length) {
      $fileNameInput.val(fileName) // 파일명 입력창에 파일명 설정
    }
    
    if ($self[0].files.length > 0) { // 파일이 선택되었을 때
      $fileDelete.show()
    } else { // 파일이 선택되지 않았을 때
      resetFileItem($itemFile); // 파일 항목 초기화
    }
  })
  // 기존 첨부된 파일 삭제용 체크박스
  $document.on('change', '.d_item_file_group .d_check_delete input[type=checkbox]', function () {
    const $self = $(this);
    const $itemFile = $self.closest('.d_item_file_group');
    const $fileComm = $itemFile.find('.d_file_comm');
    
    if ($self.is(':checked')) { // 체크되었을 때 (새로 파일 추가)
      $fileComm.removeAttr('inert'); // 파일 선택 영역 활성화
    } else { // 체크 해제되었을 때 (기존 파일 사용)
      $fileComm.attr('inert', 'inert'); // 파일 선택 영역 비활성화
      resetFileItem($itemFile); // 파일 항목 초기화
    }
  })
  // 추가 선택한 파일 삭제 버튼
  $document.on('click', '.d_item_file_group .d_file_delete', function() {
    const $self = $(this);
    const $itemFile = $self.closest('.d_item_file_group');
    resetFileItem($itemFile); // 파일 항목 초기화
    $itemFile.find('.d_inp_file').focus();
  })
  
  // 공통 - 탭
  const TabModule = function (options) {
    // 기본 설정값을 전개 연산자로 분해
    const {
      containerClass = '.d_tab_container', // 탭 컨테이너 클래스
      groupClass = '.d_tab_comm', // 탭 그룹 클래스
      tabListClass = '.d_tab_list', // 탭 list
      tabPanelClass = '.d_tab_panel', // 탭 패널
      tabTriggerClass = '.d_tab', // 탭 버튼
      titleTabClass = '.d_tit_tab', // 모바일 타이틀
      activeClass = 'on', // 활성화 클래스
      resizeThrottle = 300, // 리사이즈 쓰로틀 값
      slideSpeed = 300,
    } = { ...options };

    const $tabGroups = $(groupClass);

    if ($tabGroups.length) {
      const $window = $(window);
      
      $tabGroups.each(function () {
        let timeoutInfo = null;
        const $tabGroup = $(this);
        const $tabsPc = $tabGroup.find(`${tabListClass} ${tabTriggerClass}`);
        const $tabsMobile = $tabGroup.find(`${tabListClass} ${tabTriggerClass}`);
        const $tabs = $tabsPc.add($tabsMobile);
        const $container = $tabGroup.closest(containerClass);
        const $panels = $container.find(`> ${tabPanelClass}`);
        const $titleTab = $tabGroup.find(titleTabClass);
        const dataBreakPoint = $(this).data('breakpoint') || 1024;

        // 초기화: PC에서 선택된 탭 텍스트를 타이틀에 삽입
        const initTabText = $tabGroup.find(`${tabListClass} [aria-selected=true]`).text();
        $titleTab.html(initTabText);

        // 모바일 타이틀 클릭: 메뉴 토글
        $titleTab.on('click', function (e) {
          e.preventDefault();
          if ($tabGroup.hasClass(activeClass)) {
            $tabGroup.removeClass(activeClass)
              .find(tabListClass)
              .stop()
              .slideUp(slideSpeed);
          } else {
            $tabGroup
              .removeClass(activeClass)
              .find(tabListClass)
              .stop()
              .slideUp(slideSpeed);
            $tabGroup.addClass(activeClass)
              .find(tabListClass)
              .stop()
              .slideDown(slideSpeed);
          }
        });

        // 화면 리사이즈: 모바일 스타일 초기화
        $window.on('resize', function () {
          clearTimeout(timeoutInfo);
          timeoutInfo = setTimeout(() => {
            if ($window.outerWidth() >= dataBreakPoint) {
              $tabGroup.find(tabListClass).removeAttr('style');
              $tabGroup.removeClass(activeClass);
            }
          }, resizeThrottle);
        });

        // 탭 클릭: 탭 및 패널 상태 업데이트
        $tabs.on('click', function (e) {
          const $currentTab = $(this);
          const idx = $currentTab.parent().index();
          const tabText = $currentTab.text();
          const tabId = $currentTab.data('tab');

          if ($currentTab.is('[data-tab]')) {
            e.preventDefault();

            // 모든 탭 비활성화
            $tabs.attr('aria-selected', 'false');

            // 현재 탭 활성화
            $tabGroup.find(`${tabListClass} li`)
              .eq(idx)
              .find(tabTriggerClass)
              .attr('aria-selected', 'true');

            // 타이틀에 현재 탭 텍스트 삽입
            $titleTab.html(tabText);

            // 모바일 메뉴 닫기
            if ($window.outerWidth() < dataBreakPoint) {
              $tabGroup.find(tabListClass).stop().slideUp(slideSpeed);
              $tabGroup.removeClass(activeClass);
            }

            if ($container.length) {
              // 모든 패널 숨김
              $panels.removeClass(activeClass);

              // 선택된 패널 활성화
              $panels.filter(`[data-tabpanel="${tabId}"]`).addClass(activeClass);
            }
          }
        });

        // 모바일 외부 클릭: 메뉴 닫기
        $document.on('click focusin', function (e) {
          if (!$tabGroup.has(e.target).length) {
            $tabGroup.filter('.max_breakpoint')
              .removeClass(activeClass)
              .find(tabListClass)
              .stop()
              .slideUp(slideSpeed);
          }
        });
      });
    }
  };

  // 탭 플러그인 호출
  TabModule({
    containerClass: '.d_tab_container',
    groupClass: '.d_tab_comm',
    tabListClass: '.d_tab_list',
    tabPanelClass: '.d_tab_panel',
    tabTriggerClass: '.d_tab',
    titleTabClass: '.d_tit_tab',
    activeClass: 'on',
    resizeThrottle: 50,
    slideSpeed: 300,
  });


  function accordionComm($list, $target, speed = 300) {
    $list.on('click', $target, function (e) {
      e.preventDefault();
      const $self = $(this);
      const $parentList = $self.closest($list);
      const toggleMode = $parentList.data('toggle-mode');
      const isSlideAnimation = $parentList.data('slide') !== false;
      const isExpanded = $self.attr('aria-expanded') === 'true';
      const $next = $self.next();
      
      if (toggleMode === 'each') {
        // 독립 토글 모드: 현재 아코디언만 토글
        $self.attr('aria-expanded', !isExpanded);
        if (isSlideAnimation) {
          $next.stop().slideToggle(speed);
        }
      } else {
        // 기본 모드: 하나의 아코디언만 열림
        if (isExpanded) {
          $self.attr('aria-expanded', 'false');
          if (isSlideAnimation) {
            $self.next().stop().slideUp(speed);
          }
        } else {
          const $allTargets = $parentList.find($target);
          $allTargets.attr('aria-expanded', 'false');
          $self.attr('aria-expanded', 'true');
          if (isSlideAnimation) {
            $allTargets.next().stop().slideUp(speed);
            $next.stop().slideDown(speed);
          }
        }
      }
    });
  }
  const $listAccordion = $('.d_list_accordion');
  accordionComm($listAccordion, '.d_link_acc');
  
  // 공통 화면 fixed / unfixed
  const fixBody = (function () {
    let currentScrollTop = null;
    const $body = $('body');
    const $window = $(window);

    function unfix() {
      $body.removeAttr('style');
      $window.scrollTop(currentScrollTop);
    };

    function fix() {
      const hasVerticalOverflow = document.documentElement.scrollHeight > window.innerHeight;
      currentScrollTop = $window.scrollTop();

      const styles = {
        position: 'fixed',
        top: -currentScrollTop,
        left: 0,
        right: 0,
        bottom: 0,
        overflowY: hasVerticalOverflow ? 'scroll' : '',
      }
      $body.css(styles)
    }
    return {
      fix,
      unfix
    }
  })();

  /**
   * LayerComm Class
   * @class
   * @param {Object}  [options] - LayerComm 클래스의 옵션 설정
   * @param {string}  [options.openClass] - 레이어 팝업 토글 시키는 클래스명
   * @param {string}  [options.activeClass] - 현재 초점이 있는 레이어 팝업에 붙는 클래스명
   * @param {Function} [options.on.beforeOpen] - 레이어 팝업 열기 전 콜백 함수
   * @param {Function} [options.on.afterOpen] - 레이어 팝업 열고난 뒤 콜백 함수
   * @param {Function} [options.on.beforeClose] - 레이어 팝업 닫기 전 콜백 함수
   * @param {Function} [options.on.afterClose] - 레이어 팝업 닫고난 후 콜백 함수
   */
  class LayerComm {
    static instances = [];
    static _globalBound = false;
    static escBound = false;
    static attrs = { open: new Set(), close: new Set() };
    static _originalBodyStyle = null;
    static _currentScrollTop = null;
    static openLayers = [];
    static _closingSeq = 0;
    
    constructor(el, options = {}) {
      this.selector = el || '';
      this._$body = $('body');
      this._$window = $(window);
      this._$document = $(document);
      this.fstTab = null;
      this.lstTab = null;
      this.currentLayer = null;
      this.$openedBtn = null;
      this.prevLayer = null;
      this.closedLayer = null;
      this.callbacks = {};
  
      if (options.on && typeof options.on === 'object') {
        for (const [event, callback] of Object.entries(options.on)) {
          this.on(event, callback);
        }
      }
  
      this._init(options);

      // 인스턴스 등록
      LayerComm.instances.push(this);
    }
    
    _init(options) {
      this.$el = $(this.selector);
      this.openClass = options.openClass || 'on';
      this.activeClass = options.activeClass || 'active';
      this.openAttr = options.openAttr || 'data-open-layer';  // openAttr 옵션 추가
      this.closeAttr = options.closeAttr || 'data-close-layer';  // closeAttr 옵션 추가
      this.openAttrCamel = this._dataAttrToCamelCase(this.openAttr);  // camelCase 변환 추가
      this.closeAttrCamel = this._dataAttrToCamelCase(this.closeAttr);  // camelCase 변환 추가

      this._initEvent();
      this._executeCallback(this, 'init');
    }

    _initEvent() {
      LayerComm.addAttr('open', this.openAttr);  // openAttr 추가
      LayerComm.addAttr('close', this.closeAttr);  // closeAttr 추가
    }

    // static addAttr, removeAttr, _updateBindings 메서드 추가 (동적 바인딩)
    static addAttr(type, attr) {
      this.attrs[type].add(attr);
      this._updateBindings();
    }

    static removeAttr(type, attr) {
      this.attrs[type].delete(attr);
      this._updateBindings();
    }

    static _updateBindings() {
      LayerComm._$document = LayerComm._$document || $(document);  // _$document static 추가 (최초 참조)
      LayerComm._$document.off('click.layerComm.open').off('click.layerComm.close');

      const openSelector = Array.from(this.attrs.open).map(a => `[${a}]`).join(',');
      const closeSelector = Array.from(this.attrs.close).map(a => `[${a}]`).join(',');

      if (openSelector) {
        LayerComm._$document.on('click.layerComm.open', openSelector, this._handleGlobalOpenLayer);
      }
      if (closeSelector) {
        LayerComm._$document.on('click.layerComm.close', closeSelector, this._handleGlobalCloseLayer);
      }
    }

    destroy() {
      // 인스턴스 목록에서 제거
      LayerComm.instances = LayerComm.instances.filter(inst => inst !== this);

      LayerComm.removeAttr('open', this.openAttr);  // openAttr 제거 추가
      LayerComm.removeAttr('close', this.closeAttr);  // closeAttr 제거 추가

      // 마지막 인스턴스면 전역 이벤트 제거
      if (LayerComm.instances.length === 0) {
        this._$document.off('click.layerComm.open').off('click.layerComm.close');
        LayerComm._globalBound = false;
        LayerComm.escBound = false;
        this._$document.off('keydown.escClose');
      }
    }
  
    on(event, callback) {
      this.callbacks[event] = this.callbacks[event] || [];
      this.callbacks[event].push(callback);
    }
  
    _executeCallback = (self, action, ...args) => {
      (this.callbacks[action] || []).forEach(callback => callback(self, ...args));
    }
  
    _getFocusableElements($container) {
      const focusable = 'a[href], iframe, input, select, textarea, video[controls], audio[controls], button, [tabindex]:not([tabindex="-1"]), [contenteditable]';
      const excluded = '[disabled], [tabindex="-1"], :hidden';
      return $container.find(focusable).not(excluded);
    }

    _dataAttrToCamelCase(str) {
      return str
        .replace(/^data-/, '')
        .replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
    }
  
    static getOpenLayerCount() {
      let count = $('dialog[open]').length;
      const openElements = new Set();  // DOM 요소 자체를 Set으로 중복 제거

      LayerComm.instances.forEach(inst => {
        const classes = inst.openClass.trim().split(/\s+/);
        if (classes.length === 0) return;

        const selectorParts = classes.map(cls => `.${cls}`);
        const selector = selectorParts.join('');  // 예: '.on.on2'

        inst.$el.filter(selector).each((_, el) => {
          openElements.add(el);  // 같은 요소가 여러 인스턴스에서 잡히더라도 1번만 카운트
        });
      });

      count += openElements.size;
      return count;
    }
  
    _isBodyFixed() {
      return this._$body.css('position') === 'fixed';
    }
  
    _fix() {
      if (this._isBodyFixed()) return;

      if (LayerComm._originalBodyStyle === null) {
        LayerComm._originalBodyStyle = this._$body.attr('style') || '';
        LayerComm._currentScrollTop = this._$window.scrollTop();
      }

      const isOverflow = document.documentElement.clientHeight < document.documentElement.scrollHeight;
      this._$body.css({
        position: 'fixed',
        top: -LayerComm._currentScrollTop,
        left: 0,
        right: 0,
        bottom: 0,
        overflowY: isOverflow ? 'scroll' : '',
      });
    }
  
    _unfix() {
      if (this._isBodyFixed() && LayerComm.getOpenLayerCount() <= 1) {  // <= 1로 안전하게
        this._$body.attr('style', LayerComm._originalBodyStyle || '');
        if (LayerComm._currentScrollTop !== null) {
          this._$window.scrollTop(LayerComm._currentScrollTop);
        }
        LayerComm._originalBodyStyle = null;
        LayerComm._currentScrollTop = null;
      }
    }
    
    static _handleGlobalOpenLayer = (e) => {
      e.preventDefault();
      const reversedInstances = LayerComm.instances.slice().reverse();
      reversedInstances.find(inst => {
        const id = $(e.currentTarget).data(inst.openAttrCamel);
        if (id) {
          const layerId = `#${id}`;
          const $layer = $(layerId);
          if ($layer.length && ($layer.is(inst.selector) || $layer.closest(inst.selector).length > 0)) {
            inst.$openedBtn = $(e.currentTarget);
            inst.open(layerId);
            return true;
          }
        }
        return false;
      });
    }
  
    static _handleGlobalCloseLayer = (e) => {
      e.stopPropagation();
      const $target = $(e.target);
      const reversedInstances = LayerComm.instances.slice().reverse();
      
      reversedInstances.find(inst => {
        if ($target.is(`[${inst.closeAttr}]`) || $target.closest('.d_btn_close').length) {
          e.preventDefault();
          const $layer = $target.closest(inst.selector);  // this.selector -> inst.selector
          if ($layer.length) {
            const layerId = `#${$layer.attr('id')}`;
            inst.close(layerId);
            return true;
          }
        }
        return false;
      });
    }
  
    _togglePopup($layer, action) {
      const isDialog = $layer.prop('tagName') === 'DIALOG';
      if (action === 'open') {
        isDialog ? $layer[0].showModal() : $layer.addClass(this.openClass);
      } else {
        isDialog ? $layer[0].close() : $layer.removeClass(this.openClass);
      }
    }
  
    _canFocus($el) {
      if (!$el || !$el.length) return false;
      const el = $el[0];
      const inDoc = $.contains(document, el);
      if (!inDoc) return false;
      const visible = $el.is(':visible');          // display/visibility 모두 반영
      const enabled = !$el.is(':disabled');
      return visible && enabled;
    }

    _isInOpenLayer($el) {
      const $host = $el.closest(this.selector);
      return $host.length === 0 || $host.hasClass(this.openClass);
      // host가 없으면(일반 페이지 버튼) true, 있으면 열려있는 레이어여야 true
    }
    

    _getTransitionTotalMs($el) {
      const rawDur = ($el.css('transition-duration') || '0s').split(',');
      const rawDel = ($el.css('transition-delay') || '0s').split(',');

      const toMs = (v) => {
        v = v.trim();
        if (!v) return 0;
        if (v.endsWith('ms')) return parseFloat(v);
        if (v.endsWith('s')) return parseFloat(v) * 1000;
        return parseFloat(v) || 0;
      };

      const durs = rawDur.map(toMs);
      const dels = rawDel.map(toMs);
      const totalEach = durs.map((d, i) => d + (dels[i] || 0));
      const maxMs = Math.max(0, ...totalEach);
      return (Number.isFinite(maxMs) ? maxMs : 0) || 0;
    }
    open(layerId) {
      const $layer = $(layerId)
      if (this.$openedBtn && this.$openedBtn.length > 0) {
        $layer.data('openedBy', this.$openedBtn);
        const $prevLayer = this.$openedBtn.closest(`${this.selector}.${this.openClass}`)
        this.prevLayer = $prevLayer.length > 0 ? $prevLayer : null;
      }
      this.currentLayer = $layer;
      LayerComm.openLayers.push([this.currentLayer, this])
      this._executeCallback(this, 'beforeOpen', $layer, layerId, this.$openedBtn); // beforeOpen 콜백
      
      this._updateUIOnOpen($layer); // UI 업데이트

      this._executeCallback(this, 'afterOpen', $layer, layerId, this.$openedBtn); // afterOpen 콜백
    }

    _updateUIOnOpen($layer) {
      // UI 업데이트
      const updateUI = () => {
        this._fix();
        this._togglePopup($layer, 'open');
        this._addFocusTrap($layer);
        this._addEscClose($layer);
        this.$el.removeClass(this.activeClass);
        $layer.addClass(this.activeClass);
      }

      const isHidden = $layer.css('display') === 'none';
      updateUI()
      isHidden
        ? this._focusFirstElement($layer)
        : $layer.one('transitionend', () => this._focusFirstElement($layer));
    }
  
    close(layerId) {
      const $layer = $(layerId);
      const $openedBy = $layer.data('openedBy') || null;
      this.$openedBtn = $openedBy; // 팝업을 열었던 버튼 갱신
      this.closedLayer = $layer;
      this.prevLayer = $layer;
      this._executeCallback(this, 'beforeClose', $layer, layerId, this.$openedBtn); // beforeClose 콜백

      if (LayerComm.openLayers.length > 0 && LayerComm.openLayers[LayerComm.openLayers.length - 1][0].attr('id') === $layer.attr('id')) {
        LayerComm.openLayers.pop();
      }
      
       // 현재 팝업 갱신 설정
      if ($openedBy && $openedBy.length > 0) {
        const $prevLayerFromBtn = $openedBy.closest(`${this.selector}.${this.openClass}`); // 팝업을 열었던 버튼의 팝업(부모 팝업)
        this.currentLayer = $prevLayerFromBtn.length > 0 ? $prevLayerFromBtn : null; // 팝업을 열었던 버튼이 팝업(부모 팝업) 안에 있었다면 부모 팝업을 현재 팝업으로 갱신
      } else {
        this.currentLayer = null;
      }
  
      // UI 업데이트
      this._updateUIOnClose($layer, $openedBy)
  
      this._executeCallback(this, 'afterClose', $layer, layerId, this.$openedBtn); // afterClose 콜백
    }

    _updateUIOnClose($layer, $openedBy) {
      this._unfix();
      $layer.removeClass(this.activeClass);
      this._togglePopup($layer, 'close');
      // this._removeFocusTrap($layer)
      if (LayerComm.getOpenLayerCount() === 0) {
        this._removeEscClose();
      }

      // 팝업을 열었던 버튼
      // if (!($openedBy && $openedBy.length > 0)) return;

      // [ADD] 닫힘 직후 display 기준 분기값 확보
      const isHidden = $layer.css('display') === 'none';
      
      // [FIX] opener 유무와 무관하게 '트랩 해제'는 반드시 스케줄링
      const removeTrap = () => this._removeFocusTrap($layer);
      if (isHidden) {
        removeTrap(); // display none/block 즉시 전환
      } else {
        const onEndTrap = (e) => {
          if (e.target !== $layer[0]) return; // 레이어 자신만
          $layer.off('transitionend.layerCommClose.trap', onEndTrap);
          removeTrap();
        };
        $layer.off('transitionend.layerCommClose.trap').on('transitionend.layerCommClose.trap', onEndTrap);
        const totalMs = this._getTransitionTotalMs($layer) || 300;
        setTimeout(removeTrap, totalMs + 50); // 안전망
      }
      
      // [KEEP] opener가 없으면 포커스 복원은 스킵하되, 여기서 종료
      if (!($openedBy && $openedBy.length > 0)) return;

      // [KEEP] 이 close 사이클을 식별하는 토큰
      const closingId = ++LayerComm._closingSeq;
      $layer.data('closingId', closingId);

      const restoreFocus = () => {
        // stale handler 방지
        if ($layer.data('closingId') !== closingId) return;

        // this._removeFocusTrap($layer)

        // handler/타이머 정리
        $layer.off('transitionend.layerCommClose');
        if (restoreFocus._timer) {
          clearTimeout(restoreFocus._timer);
          restoreFocus._timer = null;
        }

        // [중요] opener가 아직 포커스 가능하고, 열려있는 레이어 안에 있거나(또는 일반 문서에 있거나) 확인
        if (this._canFocus($openedBy) && this._isInOpenLayer($openedBy)) {
          $openedBy.focus();
        } else {
          // [대체 포커스] 남아있는 레이어가 있다면 최상단 레이어의 첫 포커스 요소
          if (LayerComm.openLayers.length > 0) {
            const [topLayer, topInst] = LayerComm.openLayers[LayerComm.openLayers.length - 1];
            topInst._focusFirstElement(topLayer);
          } else {
            // 더 이상 열려있는 레이어가 없으면 body로
            (document.body || this._$document[0]).focus();
          }
        }

        // [유지] 부모 레이어 active 복원
        const $prevLayerFromBtn = $openedBy.closest(`${this.selector}.${this.openClass}`);
        if ($prevLayerFromBtn.length > 0) {
          const prevInst = LayerComm.instances.find(inst => {
            return $prevLayerFromBtn.is(inst.selector) || $prevLayerFromBtn.closest(inst.selector).length > 0;
          });
          if (prevInst) {
            $prevLayerFromBtn.addClass(prevInst.activeClass);
          }
        }
      };

      // const isHidden = $layer.css('display') === 'none';
      if (isHidden) {
        // this._removeFocusTrap($layer)
        restoreFocus()
      } else {
        // 페이드가 있음 → 레이어 "자신"의 transitionend만 받기 (버블된 자식 이벤트 무시)
        const onEnd = (e) => {
          if (e.target !== $layer[0]) return;
          // const prop = e.originalEvent && e.originalEvent.propertyName;
          // if (prop && prop !== 'opacity') return;
          restoreFocus();
        };

        $layer.off('transitionend.layerCommClose')
              .on('transitionend.layerCommClose', onEnd);

        // [ADD] 안전망 타이머: transitionend 유실 대비
        const totalMs = this._getTransitionTotalMs($layer) || 300;
        restoreFocus._timer = setTimeout(restoreFocus, totalMs + 50);
      }
    }
  
    _addFocusTrap($layer) {
      $layer.off('keydown.focusTrap');

      const setEdges = () => {
        const $focusable = this._getFocusableElements($layer);
        this.fstTab = $focusable[0] || null;
        this.lstTab = $focusable[$focusable.length - 1] || this.fstTab;
      };

      setEdges(); // 최초 세팅
  
      $layer.on('keydown.focusTrap', (e) => {
        if (e.key !== 'Tab') return;
        
        const $focusableNow = this._getFocusableElements($layer);
        if (!$focusableNow.length) return;
        const fst = $focusableNow[0];
        const lst = $focusableNow[$focusableNow.length - 1];
        const active = document.activeElement;

        // 포커스 가능한게 하나도 없으면 종료
        if (!fst) return;

        if (e.shiftKey) {
          // [FIX] 레이어 바깥에서 들어온 focus도 안전 처리
          if (active === fst || !$.contains($layer[0], active)) {
            e.preventDefault();
            lst.focus();
          }
        } else {
          if (active === lst || !$.contains($layer[0], active)) {
            e.preventDefault();
            fst.focus();
          }
        }
        this.fstTab = fst;
        this.lstTab = lst;
      });
    }
    
    _removeFocusTrap($layer) {
      $layer.off('keydown.focusTrap');
    }
  
    _addEscClose() {
      if (!LayerComm.escBound) {
        this._$document.on('keydown.escClose', (e) => {
          if (e.key === 'Escape') {
            if (LayerComm.openLayers.length > 0) {  // 스택 top 닫기 (수정)
              const [topLayer, topInst] = LayerComm.openLayers[LayerComm.openLayers.length - 1];
              const layerId = `#${topLayer.attr('id')}`;
              topInst.close(layerId);
              // ESC 닫기 후 초점 복원
              // if (LayerComm.openLayers.length > 0) {
              //   const [remainingLayer, remainingInst] = LayerComm.openLayers[LayerComm.openLayers.length - 1];
              //   remainingInst._focusFirstElement(remainingLayer);
              // }
            }
          }
        });
        LayerComm.escBound = true;
      }
    }

    _removeEscClose() {
      this._$document.off('keydown.escClose');
      LayerComm.escBound = false;
    }
  
    _focusFirstElement($layer) {
      const $focusable = this._getFocusableElements($layer);

      if ($focusable.length) {
        $focusable[0].focus();
      } else {
        $layer.focus(); // fallback
      }

      if ($focusable && $focusable.length > 0) {
        this.fstTab = $focusable[0];
        this.lstTab = $focusable[$focusable.length - 1] || this.fstTab;
      } else {
        this.fstTab = null;
        this.lstTab = null;
      }
    }
  }

  // 공통 콜백 함수 설정
  const layerComm = new LayerComm('.d_layer_comm')

  // 공통 카운터 체크
  const updateCounter = ($numCount, value, isButtonClick = false) => {
    const min = Number($numCount.attr('min')) || 0;
    const max = Number($numCount.attr('max')) || Infinity;
    let currentNum = isButtonClick ? Number($numCount.val()) || 0 : Number(value);

    if (isButtonClick) {
      currentNum += value; // 버튼 클릭 시 증가/감소
    }

    // 값 검증: min/max 범위 내로 제한
    currentNum = Math.max(min, Math.min(max, isNaN(currentNum) ? min : currentNum));

    $numCount.val(currentNum);
    $numCount.attr('aria-valuenow', currentNum);

    // 버튼 비활성화 상태 업데이트
    const $parent = $numCount.parent('.d_counter_check');
    $parent.find('.btn_minus').prop('disabled', currentNum === min);
    $parent.find('.btn_plus').prop('disabled', currentNum === max);

    // 스크린 리더용 설명 업데이트
    const $desc = $parent.find('.visually_hidden');
    $desc.text(`Range: minimum ${min}, maximum ${max}, current value ${currentNum}`);
  };

  // 버튼 클릭 이벤트
  $document.on('click', '.d_counter_check .btn_minus, .d_counter_check .btn_plus', function () {
    const $this = $(this);
    const $numCount = $this.siblings('.num_count');
    const amount = $this.hasClass('btn_minus') ? -1 : 1;

    updateCounter($numCount, amount, true);
  });
  // 입력값 변경 이벤트
  $document.on('input', '.d_counter_check .num_count', function () {
    const $this = $(this);
    updateCounter($this, $this.val());
  });
  // 포커스 아웃 시 검증
  $document.on('blur', '.d_counter_check .num_count', function () {
    const $this = $(this);
    updateCounter($this, $this.val());
  });

  // 컨텐츠 슬라이드 (공통)
  const $contentSlide = $('.d_content_slide').not('code .d_content_slide')
  if ($contentSlide.length) {
    $contentSlide.each(function (idx, el) {
      const slide = el
      const prevEl = slide.querySelector('.d_btn_prev')
      const nextEl = slide.querySelector('.d_btn_next')
      const paginationEl = slide.querySelector('.d_paging_slide');

      const swiperOptions = {
        a11y: {
          containerMessage: '이미지 슬라이드', // 슬라이드 컨테이너의 제목(기본값 null)
          prevSlideMessage: '이전 슬라이드',
          nextSlideMessage: '다음 슬라이드',
          slideLabelMessage: '현재 슬라이드 : {{index}} / 전체 슬라이드 : {{slidesLength}}',
        },
        on: {
          lock: (swiper) => {
            swiper.el.classList.add('inactive')
            swiper.params.loop = false
          },
          unlock: (swiper) => {
            swiper.el.classList.remove('inactive')
            swiper.params.loop = true
          },
        },
        loop: true,
        navigation: { prevEl, nextEl },
        ...(paginationEl ? {
          pagination: {
            clickable: true,
            el: paginationEl,
            type: 'bullets',
            renderBullet: function (index, className) {
              return `<span class="${className}" title="${index + 1}번 슬라이드로 이동"></span>`;
            },
          }
        } : {}),
      }
      
      new Swiper(slide, swiperOptions)
    });
  }
  // 설명이 긴 슬라이드
  const $wrapSlideDescLong = $('.d_wrap_slide_desc_long').not('code .d_wrap_slide_desc_long')
  if ($wrapSlideDescLong.length) {
    $wrapSlideDescLong.each(function (idx, el) {
      const slide = el.querySelector('.swiper')
      const prevEl = el.querySelector('.d_btn_prev')
      const nextEl = el.querySelector('.d_btn_next')

      const swiperOptions = {
        a11y: {
          containerMessage: '이미지 슬라이드', // 슬라이드 컨테이너의 제목(기본값 null)
          prevSlideMessage: '이전 슬라이드',
          nextSlideMessage: '다음 슬라이드',
          slideLabelMessage: '현재 슬라이드 : {{index}} / 전체 슬라이드 : {{slidesLength}}',
        },
        on: {
          lock: (swiper) => {
            swiper.el.classList.add('inactive')
            swiper.params.loop = false
          },
          unlock: (swiper) => {
            swiper.el.classList.remove('inactive')
            swiper.params.loop = true
          },
        },
        loop: true,
        navigation: { prevEl, nextEl },
        pagination: {
          clickable: true,
          el: el.querySelector('.d_paging_slide_txt'),
          type: 'custom',
          renderCustom: function (swiper, current, total) {
            return `<span class="blind">현재 슬라이드 : </span>${current} / <span class="blind">총 슬라이드 : </span>${total}`;
          }
        }
      }
      new Swiper(slide, swiperOptions)
    })
  }

  // 공통 상세 페이지 슬라이드
  const $slideDescription = $('.d_slide_description').not('code .d_slide_description')
  $slideDescription.each(function(idx, el) {
    const swiperId = el.getAttribute('data-slide-id');
    const navSwiperEl = document.querySelector(`.d_slide_nav_description[data-slide-id="${swiperId}"] .swiper`);

    // 슬라이드 공통 옵션
    const slideCommOptions = {
      a11y: {
        prevSlideMessage: '이전 슬라이드',
        nextSlideMessage: '다음 슬라이드',
        slideLabelMessage: '현재 슬라이드 : {{index}} / 전체 슬라이드 : {{slidesLength}}',
      },
      on: {
        lock: (swiper) => {
          swiper.el.classList.add('inactive')
          swiper.params.loop = false
        },
        unlock: (swiper) => {
          swiper.el.classList.remove('inactive')
          swiper.params.loop = true
        },
      },
      loop: true,
    }

    if (el) {
      let navSwiper
      // 네비게이션 슬라이드
      if (navSwiperEl) {
        navSwiper = new Swiper(navSwiperEl, {
          ...slideCommOptions,
          a11y: {
            ...slideCommOptions.a11y,
            containerMessage: '이미지 네비게이션 슬라이드',
          },
          spaceBetween: 10,
          slidesPerView: 4,
          freeMode: true,
          watchSlidesProgress: true,
        });
      }

      // 메인 슬라이드
      new Swiper(el, {
        ...slideCommOptions,
        a11y: {
          ...slideCommOptions.a11y,
          containerMessage: '이미지 슬라이드',
        },
        navigation: {
          prevEl: el.querySelector('.d_btn_prev'),
          nextEl: el.querySelector('.d_btn_next'),
        },
        thumbs: navSwiper ? { swiper: navSwiper } : {}
      });
    }
  })

  return {
    fixBody,
    layerComm,
    LayerComm,
    BasicTabManager,
  }
})();
