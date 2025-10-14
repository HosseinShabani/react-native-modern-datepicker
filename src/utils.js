import moment from 'moment-jalaali';
import { useRef, useState } from 'react';
import { Animated, Easing, I18nManager } from 'react-native';

// -----------------------------------------------------------------------------
// Calendar Configs
// -----------------------------------------------------------------------------

const jalaaliConfigs = {
  dayNames: ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'],
  dayNamesShort: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'],
  monthNames: [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
  ],
  selectedFormat: 'jYYYY/jMM/jDD',
  dateFormat: 'jYYYY/jMM/jDD',
  monthYearFormat: 'jYYYY jMM',
  timeFormat: 'HH:mm',
  hour: 'ساعت',
  minute: 'دقیقه',
  timeSelect: 'انتخاب',
  timeClose: 'بستن',
};

const gregorianConfigs = {
  dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayNamesShort: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  monthNames: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  selectedFormat: 'YYYY/MM/DD',
  dateFormat: 'YYYY/MM/DD',
  monthYearFormat: 'YYYY MM',
  timeFormat: 'HH:mm',
  hour: 'Hour',
  minute: 'Minute',
  timeSelect: 'Select',
  timeClose: 'Close',
};

// -----------------------------------------------------------------------------
// Utilities Class
// -----------------------------------------------------------------------------

class utils {
  constructor({ minimumDate, maximumDate, isGregorian, mode, reverse, configs }) {
    this.data = {
      minimumDate,
      maximumDate,
      isGregorian,
      reverse: reverse === 'unset' ? !isGregorian : reverse,
    };

    this.config = {
      ...(isGregorian ? gregorianConfigs : jalaaliConfigs),
      ...configs,
    };

    // Adjust format for date-time modes
    if (mode === 'time' || mode === 'datepicker') {
      this.config.selectedFormat = `${this.config.dateFormat} ${this.config.timeFormat}`;
    }
  }

  // ---------------------------------------------------------------------------
  // Layout & Format Helpers
  // ---------------------------------------------------------------------------

  get flexDirection() {
    const { reverse } = this.data;
    const rtl = I18nManager.isRTL;
    return { flexDirection: reverse ? (rtl ? 'row' : 'row-reverse') : 'row' };
  }

  getFormated = (date, formatName = 'selectedFormat') =>
    date.format(this.config[formatName]);

  getTime = (time) => this.getDate(time).format(this.config.timeFormat);

  getToday = () => this.getFormated(moment(), 'dateFormat');

  getMonthName = (month) => this.config.monthNames[month];

  // ---------------------------------------------------------------------------
  // Number Conversion
  // ---------------------------------------------------------------------------

  toPersianNumber = (value) => {
    const { isGregorian } = this.data;
    const strValue = String(value);
    return isGregorian
      ? this.toEnglish(strValue)
      : strValue.replace(/[0-9]/g, (d) =>
          String.fromCharCode(d.charCodeAt(0) + '۰'.charCodeAt(0) - 48)
        );
  };

  toEnglish = (value) => {
    const charCodeZero = '۰'.charCodeAt(0);
    return String(value).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - charCodeZero);
  };

  // ---------------------------------------------------------------------------
  // Date Handling
  // ---------------------------------------------------------------------------

  getDate = (time) => {
    if (!time) return moment();

    if (typeof time === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(time)) {
      return moment(`${time}T00:00:00`).local();
    }

    if (time instanceof Date) {
      return moment(time).local();
    }

    return moment(time, this.config.selectedFormat).local();
  };

  getFormatedDate = (date = new Date(), format = 'jYYYY/jMM/jDD') => {
    if (!date) return '';

    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return moment(`${date}T00:00:00`).local().format(format);
    }

    return moment(date).local().format(format);
  };

  getMonthYearText = (time) => {
    const { isGregorian } = this.data;
    const date = this.getDate(time);
    const year = this.toPersianNumber(isGregorian ? date.year() : date.jYear());
    const month = this.getMonthName(isGregorian ? date.month() : date.jMonth());
    return `${month} ${year}`;
  };

  // ---------------------------------------------------------------------------
  // Month and Year Checks
  // ---------------------------------------------------------------------------

  checkMonthDisabled = (time) => {
    const { minimumDate, maximumDate, isGregorian } = this.data;
    const date = this.getDate(time);
    let disabled = false;

    if (minimumDate) {
      const lastDayInMonth = isGregorian ? date.date(29) : date.jDate(29);
      disabled = lastDayInMonth < this.getDate(minimumDate);
    }

    if (maximumDate && !disabled) {
      const firstDayInMonth = isGregorian ? date.date(1) : date.jDate(1);
      disabled = firstDayInMonth > this.getDate(maximumDate);
    }

    return disabled;
  };

  checkArrowMonthDisabled = (time, next) => {
    const { isGregorian } = this.data;
    const date = this.getDate(time);
    const offset = next ? -1 : 1;
    return this.checkMonthDisabled(
      this.getFormated(date.add(offset, isGregorian ? 'month' : 'jMonth'))
    );
  };

  checkYearDisabled = (year, next) => {
    const { minimumDate, maximumDate, isGregorian } = this.data;
    const refDate = this.getDate(next ? maximumDate : minimumDate);
    const limitYear = isGregorian ? refDate.year() : refDate.jYear();
    return next ? year >= limitYear : year <= limitYear;
  };

  checkSelectMonthDisabled = (time, month) => {
    const { isGregorian } = this.data;
    const date = this.getDate(time);
    const updatedDate = isGregorian ? date.month(month) : date.jMonth(month);
    return this.checkMonthDisabled(this.getFormated(updatedDate));
  };

  validYear = (time, year) => {
    const { minimumDate, maximumDate, isGregorian } = this.data;
    let date = this.getDate(time);
    date = isGregorian ? date.year(year) : date.jYear(year);

    let validDate = this.getFormated(date);

    if (minimumDate && date < this.getDate(minimumDate)) {
      validDate = minimumDate;
    }
    if (maximumDate && date > this.getDate(maximumDate)) {
      validDate = maximumDate;
    }

    return validDate;
  };

  // ---------------------------------------------------------------------------
  // Month Days Generator
  // ---------------------------------------------------------------------------

  getMonthDays = (time) => {
    const { minimumDate, maximumDate, isGregorian } = this.data;
    let date = this.getDate(time);

    const totalDays = isGregorian
      ? date.daysInMonth()
      : moment.jDaysInMonth(date.jYear(), date.jMonth());

    const firstDay = isGregorian ? date.date(1) : date.jDate(1);
    const leadingEmpty = (firstDay.day() + Number(!isGregorian)) % 7;

    return [
      ...Array(leadingEmpty),
      ...Array.from({ length: totalDays }, (_, i) => {
        const current = isGregorian ? date.date(i + 1) : date.jDate(i + 1);
        let disabled = false;

        if (minimumDate) disabled = current < this.getDate(minimumDate);
        if (maximumDate && !disabled) disabled = current > this.getDate(maximumDate);

        date = this.getDate(time);

        return {
          day: i + 1,
          dayString: this.toPersianNumber(i + 1),
          date: this.getFormated(current),
          momentObj: current,
          disabled,
        };
      }),
    ];
  };

  // ---------------------------------------------------------------------------
  // Month Animation Hook
  // ---------------------------------------------------------------------------

  useMonthAnimation = (activeDate, distance, onEnd = () => null) => {
    const [lastDate, setLastDate] = useState(activeDate);
    const [direction, setDirection] = useState(null);
    const anim = useRef(new Animated.Value(0)).current;

    const triggerAnimation = (type) => {
      setDirection(type);
      setLastDate(activeDate);
      anim.setValue(1);
      Animated.timing(anim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.bezier(0.33, 0.66, 0.54, 1),
      }).start(onEnd);
    };

    const shownAnimation = {
      opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1] }),
      transform: [
        {
          translateX: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, direction === 'NEXT' ? -distance : distance],
          }),
        },
      ],
    };

    const hiddenAnimation = {
      opacity: anim,
      transform: [
        {
          translateX: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [direction === 'NEXT' ? distance : -distance, 0],
          }),
        },
      ],
    };

    return [{ lastDate, shownAnimation, hiddenAnimation }, triggerAnimation];
  };
}

export { utils };
