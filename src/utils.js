export const formatCurrentDate = () => {
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(new Date());
};