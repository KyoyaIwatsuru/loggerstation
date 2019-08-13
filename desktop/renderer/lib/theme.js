import { createMuiTheme } from '@material-ui/core/styles'

// Create a theme instance.
const theme = createMuiTheme({
  palette: {
    primary: {
      main: '#384d67',
    },
    secondary: {
      main: '#e3d8a0',
    },
    background: {
      default: '#ffffff',
      light: '#f5f7f7',
      dark: '#eceff1',
    },
    text: {
      primary: '#2c3e50',
    },
  },
})

export default theme