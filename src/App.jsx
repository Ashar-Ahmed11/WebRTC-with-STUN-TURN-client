import logo from './logo.svg';
import './App.css';
import { useContext } from 'react';
import AppContext from './components/context/appContext';
import { Switch, Route, Link } from 'react-router-dom/cjs/react-router-dom.min';
import VideoCall from './components/VideoCall';

function App() {
  const context = useContext(AppContext)
  const { helloworld } = context
  console.log(helloworld);

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/">Video Calling App</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav" aria-controls="nav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="nav">
            <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
              <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>
            </ul>
          </div>
        </div>
      </nav>

      {/* <div className="d-flex py-3 justify-content-center">

        <Link to="/"> <div className="btn btn-outline-primary px-2 mx-2">Home</div></Link>
        <Link to="/about"> <div className="btn btn-outline-primary px-2 mx-2">About</div></Link>
        <Link to="/users"> <div className="btn btn-outline-primary px-2 mx-2">Users</div></Link>
        <Link to="/video"> <div className="btn btn-outline-primary px-2 mx-2">Video</div></Link>
      </div> */}
      <div>


        <Switch>

          <Route path="/" exact>
          <VideoCall />

          </Route>
          {/* <Route path="/about" exact>
            <h1 className="text-center">About Component</h1>
          </Route>
          <Route path="/users" exact>
            <h1 className="text-center">Users Component</h1>
          </Route>
          <Route path="/video" exact>
          </Route> */}
        </Switch>
      </div>

    </>

  );
}

export default App;
