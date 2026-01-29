(function () {
  "use strict";

  // 프로필 정보 툴팁 빈 공간 클릭시 닫기
  $(document).on('click focusin', function(e) {
    const $groupRelate = $('.g-tit-profile'); // 묶어주는 요소
    
    if (!$groupRelate.has(e.target).length) {
      $('.g-info-profile').removeClass('open')
    }
  });
  // 프로필 정보 툴팁 토글
  $('.g-link-profile').on('click', function (e) {
    e.preventDefault();
    $(this).closest('.g-info-profile').toggleClass('open')
  })

  // 사이드바 자체 토글
  $('.g-btn-fold').on('click', function (e) {
    e.preventDefault();
    $('.g-sidebar').toggleClass('fold_on')
  })

  
  // 사이드 메뉴 토글 공통 함수
  /**
   * 
   * @param {Object} options - 토글 동작에 필요한 옵션 객체
   * @param {JQuery} options.$allClassTargets - 모든, 클래스 타겟 요소 (초기화 대상)
   * @param {JQuery} options.$currentClassTarget - 현재 클릭된, 클래스 타겟 요소
   * @param {JQuery} options.$allSubMenus - 모든, 서브 메뉴 요소 (슬라이드 업/다운 대상)
   * @param {JQuery} options.$currentSubMenu - 현재 타겟의, 서브 메뉴 요소 (슬라이드 업/다운 대상)
   * @param {string} [options.activeClass = 'active'] - 활성화 상태를 나타내는 클래스명 (기본값: 'active')
   * @param {number} [options.duration = 200] - 슬라이드 애니메이션 지속 시간 (밀리초, 기본값: 200)
   * @returns {void}
  */
  const toggleMenu = ({$allClassTargets, $currentClassTarget, $allSubMenus, $currentSubMenu, activeClass = 'active', duration = 200}) => {
    const isActive = $currentClassTarget.hasClass(activeClass);

    // 모든 항목 초기화
    $allClassTargets.removeClass(activeClass);
    $allSubMenus.stop().slideUp(duration);

    // 활성화/비활성화 토글
    if (!isActive) {
      $currentClassTarget.addClass(activeClass);
      $currentSubMenu.stop().slideDown(duration);
    }
  };

  // 사이드 메뉴 카테고리 토글
  const $nav = $('.g-list-nav')
  const $linkCate = $nav.find('.g-link-cate')
  const $linkDepth1 = $nav.find('.g-link-depth1')

  $linkCate.on('click', function (e) {
    const $self = $(this);
    e.preventDefault();

    toggleMenu({
      $allClassTargets: $nav.find('>li'),
      $currentClassTarget: $self.closest('li'),
      $allSubMenus: $nav.find('.g-list-depth1'),
      $currentSubMenu: $self.parent().next('.g-list-depth1'),
    });
  })

  // 사이드바 메뉴 타이틀 토글
  $linkDepth1.on('click', function (e) {
    const $self = $(this)
    const hasSubMenu = $self.find('i').length > 0 && $self.next('.g-cont-menu').length
    
    if (hasSubMenu) {
      e.preventDefault();
      const isActive = $self.hasClass('active')
      if (isActive) {
        // 열려 있을 때
        $self.removeClass('active')
      } else {
        // 닫혀 있을 때
        $self.closest('.g-list-nav').find('.g-link-depth1').removeClass('active')
        $self.addClass('active')
      }
    }
  })

  // 파라미터 체크
  // function getQueryParam(param, href) {
  //   const url = new URL(href)
  //   const params = new URLSearchParams(url.search)
    
  //   return params.get(param)
  // }
  // const param = getQueryParam('name', window.location.href)
  // $(`#${param}`).addClass('active')

  // 콘텐츠 현재 너비 체크
  // function checkPopupContentSize() {
  //   $('.g-pop-tit').text('')
  //   const targetEl = $('.g-pop-tit')
  //   const contentSize = `${targetEl.parent().outerWidth()}px`
  //   targetEl.text(contentSize)
  // }
  // checkPopupContentSize()

  // 별도 화면 팝업 - 콘텐츠 여백 조정
  // const $setPadding = $('.g-set-padding')
  // $setPadding.on('change', function (e) {
  //   const num = `${e.target.value}px`
  //   $(this).parents('.g-pop-example').css({
  //     'padding-left': num,
  //     'padding-right': num
  //   })
  //   checkPopupContentSize()
  // })

  // html 태그를 엔티티로 변경하여 하이라이트 적용하는 코드
  const htmlCode = document.querySelectorAll('code.lang-html');
  const codeHighlight = {
    init(codeHtml) {
      // highlight를 위해 html로 읽히지 않게 특수문자 사용
      const escapeHtml = (html) => {
        return html.replace(/[&<>"']/g, match => {
          switch (match) {
            case "&":
              return "&amp;";
            case "<":
              return "&lt;";
            case ">":
              return "&gt;";
            case '"':
              return "&quot;";
            case "'":
              return "&#039;";
            default:
              return match;
          }
        });
      };
      codeHtml.forEach(el => {
        el.innerHTML = escapeHtml(el.innerHTML);
      })
    }
  };
  codeHighlight.init(htmlCode);
  $(function () {

    // 가이드 메뉴 update 알림 기능
    // 현재 날짜 가져오기
    const now = new Date();

    // 콘텐츠 영역의 링크를 순회
    $('.g-tit-link').each(function () {
      const updateDayStr = $(this).data('update-day');
      const updateDay = new Date(updateDayStr);

      // 날짜 차이 계산 (밀리초 -> 일 단위)
      const timeDiff = now - updateDay;
      const diffDays = timeDiff / (1000 * 60 * 60 * 24);

      // diffDays <= 7: 최근 일주일 내 업데이트
      const id = $(this).attr('id');

      if (diffDays <= 7) {
        // 네비게이션에서 id와 href가 일치하는 링크에 .recent 클래스 추가
        $(`.g-list-nav a[href="#${id}"]`).addClass('recent');
      }
    });

    // 코드 보기 토글
    $('.g-btn-toggle').on('click', function () {
      $(this).toggleClass('active')
    });

    // 메뉴 및 타이틀 클릭시 스크롤 애니메이션
    // $('.g-tit .g-tit-link:not(.is-popup-tit), .g-list-nav a').on('click', function () {
    //   const href = $(this).attr('href');
    //   const targetOffset = $(href).offset().top;
    //   const headerHeight = $('header').outerHeight();

    //   $('html, body').animate({
    //     scrollTop: targetOffset - headerHeight
    //   }, 300)
    // });

    // const $window = $(window);
    // const $cWrapper = $('.g-wrapper');
    // $('.c-btn-menu').on('click', function () {
    //   $cWrapper.toggleClass('menu-on');
    // });
    // $('.dimmed-nav').on('click', function () {
    //   $cWrapper.removeClass('menu-on');
    // });
    const widCheck = () => {
      const width = $window.innerWidth();
      if (width > 768) {
        $cWrapper.removeClass('menu-on');
      } else {
        $('.g-list-nav a').on('click', function () {
          $cWrapper.removeClass('menu-on');
        })
      }
    }
    function resizeEvents() {
      // widCheck();
      // checkPopupContentSize()
    }
    // $window.on('resize', resizeEvents);

    // function scrollSpy() {
    //   $('.g-tit-link:not(.is-popup-tit)').each(function(idx, el) {
    //     const offsetTop = $(el).offset().top;
    //     if(window.scrollY >= parseInt(offsetTop, 10) - 61){
    //       $('.g-list-nav a').removeClass('on');
    //       const id = $(el).attr('href');
    //       $(`.g-list-nav a[href="${id}"]`).addClass('on')
    //     }
    //   })
    // }
    // scrollSpy();
    // $(window).on('scroll', scrollSpy)
  })

  const isGit = window.location.href.includes('192.168.1.206:1000');
  if (!isGit) {
    $('[rel="shortcut icon"]').attr('href', '../../images/guide/favicon-local.ico')
  }
})();
