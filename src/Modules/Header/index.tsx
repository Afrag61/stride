import DesktopNavigation from "./components/DesktopNavigation";
import MobileNavigationDrawer from "./components/MobileNavigationDrawer";
import Actions from "./components/Actions";
import Logo from "@/components/UI/Logo";
import { WinterAnnouncementBar } from "@/components/UI/WinterTheme";

const Header = () => {
    return (
        <>
            <WinterAnnouncementBar>
                Free shipping on orders over $75 | Use code{" "}
                <span className="font-bold">STRIDE20</span> for 20% off your
                first order
            </WinterAnnouncementBar>
            <header id="main-header" className="bg-background/90 backdrop-blur-sm sticky top-0 border-b border-border z-50">
                <div className="mx-auto max-w-7xl px-4 lg:px-8">
                    <div className="flex h-16 items-center justify-between lg:h-20 ">
                        {/* Mobile Navigation Button */}
                        <MobileNavigationDrawer />
                        {/* Logo */}
                        <Logo />

                        {/* Desktop Navigation */}

                        <DesktopNavigation />

                        {/* Actions */}

                        <Actions />
                    </div>
                </div>
            </header>
        </>
    );
};

export default Header;
