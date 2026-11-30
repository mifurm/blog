// Semantic colour tokens shared by every diagram. Light and dark variants are generated from the same layouts.
// Meaning is consistent across figures:
//   blue = platform / Azure Local     purple = AI services and agents   teal = local data / isolated boundary
//   amber = humans and authority      green = keeps working             red = failure / blocked / external risk
//   slate = existing systems that stay authoritative

export const themes = {
  light: {
    name: 'light',
    frame: '#F5F8FC', frameStroke: '#DCE4EF',
    card: '#FFFFFF', cardAlt: '#F0F4FA', border: '#D3DCE9', borderStrong: '#AEBBD0',
    ink: '#0E2038', muted: '#4A5A74', faint: '#7A889F',
    blue: '#0F6CBD', blueInk: '#0B4F8D', blueFill: '#E6F0FB', blueMid: '#B9D5F2',
    purple: '#5B52C9', purpleInk: '#463DAE', purpleFill: '#ECEBFA', purpleMid: '#C9C5F1',
    teal: '#0A7C86', tealInk: '#07626A', tealFill: '#E1F3F4', tealMid: '#A9DADD',
    amber: '#C47A0A', amberInk: '#8A4F00', amberFill: '#FFF3DB', amberMid: '#F2CF8C',
    green: '#13803F', greenInk: '#0C6330', greenFill: '#E4F4EA', greenMid: '#A9D8BC',
    red: '#C02A43', redInk: '#9A1E34', redFill: '#FCEBEE', redMid: '#EFB3BD',
    slate: '#52627C', slateInk: '#3B4A62', slateFill: '#EBF0F6', slateMid: '#C2CDDC',
    onAccent: '#FFFFFF',
    shadow: { color: '#0B2A4A', o1: 0.07, o2: 0.12 },
  },
  dark: {
    name: 'dark',
    frame: '#0E1727', frameStroke: '#26354F',
    card: '#152238', cardAlt: '#1A2A45', border: '#2B3D5C', borderStrong: '#4A5F85',
    ink: '#EAF0FA', muted: '#AAB9D1', faint: '#7F90AC',
    blue: '#6CB1FF', blueInk: '#9CCBFF', blueFill: '#14304F', blueMid: '#26527F',
    purple: '#A9A6FF', purpleInk: '#C3C1FF', purpleFill: '#252350', purpleMid: '#47448C',
    teal: '#4FD3C8', tealInk: '#8BE5DC', tealFill: '#11383F', tealMid: '#1F6A70',
    amber: '#F5B94F', amberInk: '#FFD08A', amberFill: '#3A2C12', amberMid: '#7B5A1C',
    green: '#5BD896', greenInk: '#94E8BC', greenFill: '#133A29', greenMid: '#256B49',
    red: '#FF8C9E', redInk: '#FFB3BF', redFill: '#40202B', redMid: '#7C3445',
    slate: '#9FB1CB', slateInk: '#C3D0E4', slateFill: '#1D2B43', slateMid: '#3F5276',
    onAccent: '#0E1727',
    shadow: { color: '#000000', o1: 0.28, o2: 0.4 },
  },
};
