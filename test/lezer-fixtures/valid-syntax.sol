pragma solidity >=0.8.29;
interface I { function d() external; }
contract Base {}
contract LayoutAfterInheritance is Base layout at 0x12 {
    uint x;
}
contract Valid {
    function h(uint a) internal pure returns (uint) { return a; }
    function emptyTuple() public pure returns (bytes memory) {
        return abi.encodeCall(I.d, ());
    }
    function singleDeclaration(bytes memory b) public pure returns (uint256) {
        (uint256 c) = abi.decode(b, (uint256));
        (bytes memory d) = b;
        return c + d.length;
    }
    function functionTypedLocals() public view {
        function(uint) internal pure returns (uint) q = h;
        function() external view p;
        function(uint) internal pure returns (uint)[2] memory fixedList;
        function() external[] memory list = new function() external[](2);
        q(1);
    }
    function payableAddresses(address to) public pure {
        address payable single = payable(to);
        address payable[] memory many = new address payable[](2);
        (address first, address payable second) = (to, payable(to));
        many[0] = single;
    }
    function memberNamedLikeAType() public view returns (address) {
        return this.memberNamedLikeAType.address;
    }
}
